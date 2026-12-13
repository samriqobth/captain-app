import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import useEventBuffer from '../src/hooks/use-event-buffer';

global.IS_REACT_ACT_ENVIRONMENT = true;
let api;
function Probe({handler}) {
    api = useEventBuffer(handler);
    return null;
}
let tree;
beforeEach(() => { jest.useFakeTimers(); });
afterEach(async () => {
    if (tree) await act(async () => tree.unmount());
    tree = null;
    jest.useRealTimers();
    jest.restoreAllMocks();
});

test('malformed events and a throwing handler do not stall tracking; newest handler receives subsequent events', async () => {
    const first = jest.fn(() => { throw new Error('fixture'); });
    const second = jest.fn();
    jest.spyOn(console,'warn').mockImplementation(() => {});
    await act(async () => { tree = TestRenderer.create(<Probe handler={first}/>); });
    api.addEvent(null);
    api.addEvent({});
    api.addEvent({data:{heading:10}});
    api.addEvent({data:{heading:20}});
    act(() => jest.advanceTimersByTime(3000));
    expect(first).toHaveBeenCalledTimes(1);
    await act(async () => tree.update(<Probe handler={second}/>));
    act(() => jest.advanceTimersByTime(1000));
    expect(second).toHaveBeenCalledWith({heading:20});
    api.addEvent({data:{heading:30}});
    act(() => jest.advanceTimersByTime(2000));
    expect(second).toHaveBeenLastCalledWith({heading:30});
});
test('clear cancels pending animation and unmount leaves no timers', async () => {
    const handler = jest.fn();
    const interval = jest.spyOn(global, 'setInterval');
    const cancel = jest.spyOn(global, 'clearInterval');
    await act(async () => { tree = TestRenderer.create(<Probe handler={handler}/>); });
    api.addEvent({data:1}); api.addEvent({data:2});
    act(() => jest.advanceTimersByTime(3000));
    expect(handler).toHaveBeenCalledTimes(1);
    api.clearEvents();
    act(() => jest.advanceTimersByTime(5000));
    expect(handler).toHaveBeenCalledTimes(1);
    await act(async () => tree.unmount()); tree = null;
    expect(cancel).toHaveBeenCalledWith(interval.mock.results[0].value);
    api.addEvent({data:3});
    act(() => jest.advanceTimersByTime(10000));
    expect(handler).toHaveBeenCalledTimes(1);
});

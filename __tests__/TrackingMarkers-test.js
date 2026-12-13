import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import DriverMarker from '../src/components/DriverMarker';
import VehicleMarker from '../src/components/VehicleMarker';

let mockHandleEvent;
jest.mock('@react-navigation/native', () => ({ useFocusEffect: () => {} }));
jest.mock('../src/components/TrackingMarker', () => () => null);
jest.mock('../src/hooks/use-socket-cluster-client', () => () => ({ listen: jest.fn() }));
jest.mock('../src/hooks/use-event-buffer', () => (handler) => {
    mockHandleEvent = handler;
    return { addEvent: jest.fn(), clearEvents: jest.fn() };
});
jest.mock('../src/utils/location', () => ({ getCoordinates: () => [15, 44] }));

const resource = { id: 'resource-1', latitude: 15, longitude: 44, getAttribute: () => undefined };
const markers = [
    ['Driver', DriverMarker, { driver: resource }],
    ['Vehicle', VehicleMarker, { vehicle: resource }],
];
describe.each(markers)('%s marker', (_name, Marker, props) => {
    test('forwards position and heading in the movement event', async () => {
        const onPositionChange = jest.fn();
        const onHeadingChange = jest.fn();
        const onMovement = jest.fn();
        let renderer;
        await ReactTestRenderer.act(() => {
            renderer = ReactTestRenderer.create(<Marker {...props} onPositionChange={onPositionChange} onHeadingChange={onHeadingChange} onMovement={onMovement} />);
        });
        try {
            const data = { location: { type: 'Point', coordinates: [44.2, 15.25] }, heading: 90 };
            mockHandleEvent(data);
            expect(onPositionChange).toHaveBeenCalledWith({ latitude: 15.25, longitude: 44.2 });
            expect(onHeadingChange).toHaveBeenCalledWith(90);
            expect(onMovement).toHaveBeenCalledWith({ data, coordinates: { latitude: 15.25, longitude: 44.2 }, heading: 90 });
        } finally {
            await ReactTestRenderer.act(() => renderer.unmount());
        }
    });
    test('rejects invalid GeoJSON coordinates and keeps zero coordinates', async () => {
        const onPositionChange = jest.fn();
        let renderer;
        await ReactTestRenderer.act(() => { renderer = ReactTestRenderer.create(<Marker {...props} onPositionChange={onPositionChange} />); });
        try {
            mockHandleEvent({location:{coordinates:[181,91]}});
            expect(onPositionChange).not.toHaveBeenCalled();
            mockHandleEvent({location:{coordinates:[0,0]}});
            expect(onPositionChange).toHaveBeenCalledWith({latitude:0,longitude:0});
        } finally { await ReactTestRenderer.act(() => renderer.unmount()); }
    });
    test('heading works without a position callback', async () => {
        const onHeadingChange = jest.fn();
        let renderer;
        await ReactTestRenderer.act(() => {
            renderer = ReactTestRenderer.create(<Marker {...props} onHeadingChange={onHeadingChange} />);
        });
        try {
            mockHandleEvent({ heading: 45 });
            expect(onHeadingChange).toHaveBeenCalledWith(45);
        } finally {
            await ReactTestRenderer.act(() => renderer.unmount());
        }
    });
});

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { DriverNavigatorOptions, ReportDateHeader } from '../src/navigation/DriverNavigatorOptions';

const mockState = { orders: [], unread: 0, dark: false, store: {} };
const mockTheme = { primary: {val:'#123456'}, tabIconBlur:{val:'#999999'}, background:{val:'#ffffff'}, borderColor:{val:'#dddddd'}, '$gray-100':{val:'#eeeeee'}, '$gray-300':{val:'#cccccc'}, '$gray-600':{val:'#666666'}, '$gray-800':{val:'#333333'} };
jest.mock('tamagui', () => ({ useTheme: () => mockTheme, Text:'NavText', View:'NavView', XStack:'NavStack', Image:'NavImage' }));
jest.mock('../src/contexts/OrderManagerContext', () => ({ useOrderManager: () => ({ allActiveOrders:mockState.orders }) }));
jest.mock('../src/contexts/ChatContext', () => ({ useChat: () => ({ unreadCount:mockState.unread }) }));
jest.mock('../src/contexts/TempStoreContext', () => ({ useTempStore: () => ({ store:mockState.store }) }));
jest.mock('../src/hooks/use-app-theme', () => ({ __esModule:true, default:() => ({isDarkMode:mockState.dark}) }));
jest.mock('../src/utils', () => ({ config: () => undefined }));
jest.mock('../src/utils/format', () => ({ configCase: (name) => name }));
jest.mock('../src/components/DriverOnlineToggle', () => () => null);
jest.mock('react-native-device-info', () => ({getVersion:()=> '1',getBuildNumber:()=> '1'}));
jest.mock('@react-native-community/blur', () => ({BlurView:'NavBlur'}));

function Navigator({screenOptions}) {
    return <Options options={screenOptions} />;
}
function Options() { return null; }

test('updates badge counts and theme without hooks inside option callbacks', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<DriverNavigatorOptions Navigator={Navigator} />);
    });
    try {
        let opts = tree.root.findByType(Options).props.options;
        expect(opts({route:{name:'DriverTaskTab'}}).tabBarBadge).toBe(0);
        expect(opts({route:{name:'DriverChatTab'}}).tabBarBadge).toBe(0);
        expect(opts({route:{name:'DriverDashboardTab'}}).tabBarBadge).toBeUndefined();
        expect(opts({route:{name:'DriverTaskTab'}}).tabBarLabelStyle).toEqual(expect.objectContaining({fontSize:expect.any(Number)}));
        mockState.orders = [{id:'order-1'}, {id:'order-2'}];
        mockState.unread = 3;
        mockState.dark = true;
        await ReactTestRenderer.act(async () => tree.update(<DriverNavigatorOptions Navigator={Navigator} />));
        opts = tree.root.findByType(Options).props.options;
        expect(opts({route:{name:'DriverTaskTab'}}).tabBarBadge).toBe(2);
        expect(opts({route:{name:'DriverChatTab'}}).tabBarBadge).toBe(3);
        expect(opts({route:{name:'DriverTaskTab'}}).tabBarBadgeStyle.opacity).toBe(1);
        expect(opts({route:{name:'DriverTaskTab'}}).tabBarStyle.borderTopColor).toBe('#333333');
    } finally {
        await ReactTestRenderer.act(async () => tree.unmount());
    }
});

test('report header tolerates absent or invalid temporary records and updates when present', async () => {
    let tree;
    mockState.store = {};
    await ReactTestRenderer.act(async () => { tree = ReactTestRenderer.create(<ReportDateHeader resource="issue" />); });
    try {
        expect(tree.root.findByType('NavText').props.children).toBe('');
        mockState.store = { issue:{created_at:'not-a-date'} };
        await ReactTestRenderer.act(async () => tree.update(<ReportDateHeader resource="issue" />));
        expect(tree.root.findByType('NavText').props.children).toBe('');
        mockState.store = { issue:{created_at:'2026-01-03T12:00:00'} };
        await ReactTestRenderer.act(async () => tree.update(<ReportDateHeader resource="issue" />));
        expect(tree.root.findByType('NavText').props.children).toContain('Jan 03, 2026');
    } finally {
        await ReactTestRenderer.act(async () => tree.unmount());
    }
});

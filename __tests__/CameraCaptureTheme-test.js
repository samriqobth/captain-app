import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

const mockTheme = {};
const mockGetTokenValue = jest.fn();
jest.mock('tamagui', () => {
    const React = require('react');
    const host = (name) => ({ children, ...props }) => React.createElement(name, props, children);
    const Button = host('CameraButton');
    Button.Text = host('CameraButtonText');
    return {
        YStack: host('CameraYStack'), XStack: host('CameraXStack'), Button, Text: host('CameraText'),
        Image: host('CameraImage'), Card: host('CameraCard'), ScrollView: host('CameraScrollView'),
        useTheme: () => mockTheme, getTokenValue: (...args) => mockGetTokenValue(...args),
    };
});
jest.mock('react-native-vision-camera', () => {
    const React = require('react');
    const Camera = React.forwardRef(() => null);
    Camera.getCameraPermissionStatus = jest.fn().mockResolvedValue('granted');
    return { Camera, useCameraDevice: () => ({ id: 'back' }) };
});
jest.mock('react-native-image-picker', () => ({
    launchImageLibrary: jest.fn().mockResolvedValue({ assets: [{ uri: 'file:///photo.jpg' }] }),
}));
jest.mock('react-native-fs', () => ({}));
jest.mock('../src/hooks/use-dimensions', () => ({ __esModule: true, default: () => ({ screenHeight: 800 }) }));
jest.mock('../src/hooks/use-camera-active', () => ({ useCameraActive: () => true }));
jest.mock('../src/utils/toast', () => ({ toast: { info: jest.fn(), error: jest.fn() }, ToastPosition: { TOP: 'top' } }));
import CameraCapture from '../src/components/CameraCapture';

const colors = {
    legacy: { borderColorWithShadow:'#111111', 'blue-500':'#222222', 'blue-700':'#333333', default:'#444444', defaultBorder:'#555555', defaultText:'#666666', error:'#777777', errorBorder:'#888888', errorText:'#999999' },
    waypoint: { border:'#aaaaaa', primary:'#bbbbbb', primaryDeep:'#cccccc', surfaceRaised:'#dddddd', textPrimary:'#eeeeee', dangerFill:'#aa0000', dangerBorder:'#bb0000', dangerText:'#cc0000' },
};
function button(tree, label) {
    return tree.root.findAllByType('CameraButton').find(node =>
        node.findAllByType('CameraButtonText').some(text => [text.props.children].flat().join('') === label)
    );
}

test.each(['legacy', 'waypoint'])('uses the correct camera theme in %s', async appearance => {
    Object.keys(mockTheme).forEach(key => delete mockTheme[key]);
    Object.entries(colors[appearance]).forEach(([key,val]) => { mockTheme[key] = { val }; });
    mockGetTokenValue.mockReset().mockReturnValue(appearance === 'legacy' ? 8 : 10);
    let tree;
    await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<CameraCapture appearance={appearance} />);
    });
    try {
        const snap = button(tree, 'Snap');
        expect(snap.props.style).toEqual({
            backgroundColor: appearance === 'legacy' ? colors.legacy['blue-500'] : colors.waypoint.primary,
            borderColor: appearance === 'legacy' ? colors.legacy['blue-700'] : colors.waypoint.primaryDeep,
        });
        await ReactTestRenderer.act(async () => button(tree, 'Gallery').props.onPress());
        await ReactTestRenderer.act(() => button(tree, '1 Photos').props.onPress());
        expect(tree.root.findByType('CameraImage').props.borderRadius).toBe(appearance === 'legacy' ? 8 : 10);
        expect(mockGetTokenValue).toHaveBeenCalledWith(appearance === 'legacy' ? '$4' : '$compact', 'radius');
        expect(button(tree,'X').props.style).toEqual({
            backgroundColor: appearance === 'legacy' ? colors.legacy.error : colors.waypoint.dangerFill,
            borderColor: appearance === 'legacy' ? colors.legacy.errorBorder : colors.waypoint.dangerBorder,
        });
    } finally {
        await ReactTestRenderer.act(() => tree.unmount());
    }
});

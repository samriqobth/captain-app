import React from 'react';
import { FlatList, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import BottomSheetSelect from '../BottomSheetSelect';

// Stub the unused legacy theme hook too, so the same test can run against the
// pre-fix component without importing its full theme graph.
jest.mock('../../hooks/use-app-theme', () => ({ __esModule: true, default: () => ({ isDarkMode: false }) }));

// Isolate the legacy component from theme setup and native animation.
// The repository's existing bottom-sheet mock retains the list.
jest.mock('tamagui', () => {
    const React = require('react');
    const { View, Text, Pressable } = require('react-native');
    const Button = ({ children, onPress }) => React.createElement(Pressable, { onPress }, children);
    Button.Text = Text;
    return {
        Text,
        Button,
        YStack: View,
        useTheme: () => Object.fromEntries(
            ['background', 'borderColorWithShadow', 'secondary', 'textPrimary', 'surface', 'borderColor'].map(
                (key) => [key, { val: '#000000' }]
            )
        ),
    };
});

let tree;
afterEach(() => {
    if (tree) ReactTestRenderer.act(() => tree.unmount());
    tree = undefined;
});

function mount(props) {
    ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<BottomSheetSelect renderInPlace {...props} />);
    });
}

function search(text) {
    ReactTestRenderer.act(() => tree.root.findByType(TextInput).props.onChangeText(text));
}

function list() {
    return tree.root.findByType(FlatList).props;
}

describe('legacy bottom-sheet selection', () => {
    it('mounts with object selection and filters by explicit label and numeric key without remounting', () => {
        const options = [{ key: 17, label: 'Open' }, { key: 42, label: 'Closed' }, { key: 3, label: null }];
        mount({ value: options[0], options, optionValue: 'key', optionLabel: 'label' });
        const input = tree.root.findByType(TextInput);
        search('closed');
        expect(list().data).toEqual([options[1]]);
        expect(tree.root.findByType(TextInput)).toBe(input);
        search('17');
        expect(list().data).toEqual([options[0]]);
        expect(list().keyExtractor(options[0], 0)).toBe('0');
        search('missing');
        expect(list().data).toEqual([]);
    });

    it('uses current callbacks after rerender and preserves the raw numeric selected value', () => {
        const oldChange = jest.fn();
        const onChange = jest.fn();
        const onSelect = jest.fn();
        const options = [{ key: 17, label: 'Open' }];
        const props = { options, optionValue: 'key', optionLabel: 'label' };
        mount({ ...props, onChange: oldChange });
        ReactTestRenderer.act(() => tree.update(<BottomSheetSelect renderInPlace {...props} onChange={onChange} onSelect={onSelect} />));
        ReactTestRenderer.act(() => list().renderItem({ item: options[0], index: 0 }).props.onPress());
        expect(oldChange).not.toHaveBeenCalled();
        expect(onChange).toHaveBeenCalledWith(17);
        expect(onSelect).toHaveBeenCalledWith(17);
    });

    it('shows the selected label for a zero-valued option without changing the value', () => {
        const onChange = jest.fn();
        const options = [{ key: 0, label: 'Zero' }];
        mount({ options, optionValue: 'key', optionLabel: 'label', onChange });
        ReactTestRenderer.act(() => list().renderItem({ item: options[0], index: 0 }).props.onPress());
        expect(onChange).toHaveBeenCalledWith(0);
        const trigger = tree.root.findAllByType(require('tamagui').Button)[0];
        expect(trigger.props.children.props.children).toBe('Zero');
    });

    it('supports strings and name-based custom option search', () => {
        const participant = { id: 'p-1', name: 'Amina' };
        mount({ options: ['Pending', participant], renderOption: () => null });
        search('AMINA');
        expect(list().data).toEqual([participant]);
        search('pending');
        expect(list().data).toEqual(['Pending']);
    });
});

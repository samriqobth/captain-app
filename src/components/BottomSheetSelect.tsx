import React, { useState, useMemo, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import { Keyboard } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetFlatList, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useTheme, Text, Button, YStack } from 'tamagui';
import { Portal } from '@gorhom/portal';
import { titleize as titleizeString } from 'inflected';
// Preserve raw numeric and object values at the selection boundary.
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const searchText = (value) => typeof value === 'string' || typeof value === 'number' ? String(value).toLowerCase() : '';

const BottomSheetSelect = forwardRef(
    (
        {
            value,
            onChange,
            onSelect,
            options = [],
            optionValue,
            optionLabel,
            renderOption,
            placeholder = 'Select an option',
            searchPlaceholder = 'Search options',
            title,
            portalHost = 'MainPortal',
            snapTo = '90%',
            humanize = false,
            onBottomSheetPositionChanged,
            onBottomSheetOpened,
            onBottomSheetClosed,
            virtual = false,
            renderInPlace = false,
        },
        ref
    ) => {
        const theme = useTheme();
        const [selected, setSelected] = useState(value);
        const [searchTerm, setSearchTerm] = useState('');
        const bottomSheetRef = useRef(null);
        const searchInputRef = useRef(null);
        const snapPoints = useMemo(() => [snapTo], [snapTo]);

        const openBottomSheet = useCallback(() => {
            Keyboard.dismiss();
            bottomSheetRef.current?.snapToPosition(snapTo);
        }, [snapTo]);

        const closeBottomSheet = useCallback(() => {
            Keyboard.dismiss();
            bottomSheetRef.current?.close();
        }, []);

        // Expose bottomSheetRef to parent components
        useImperativeHandle(
            ref,
            () => ({
                openBottomSheet,
                closeBottomSheet,
                getRef: () => bottomSheetRef.current,
            }),
            [openBottomSheet, closeBottomSheet]
        );

        const filteredOptions = useMemo(() => {
            return options.filter((option) => {
                const lowerSearch = searchTerm.toLowerCase();
                if (lowerSearch) {
                    if (typeof option === 'string') {
                        return option.toLowerCase().includes(lowerSearch);
                    }

                    if (!isObject(option)) {
                        return searchText(option).includes(lowerSearch);
                    }

                    const label = typeof optionLabel === 'string' ? option[optionLabel] : option.label ?? option.name ?? option.title;
                    const value = typeof optionValue === 'string' ? option[optionValue] : option.value ?? option.id ?? option.key;
                    return searchText(value).includes(lowerSearch) || searchText(label).includes(lowerSearch);
                }

                return true;
            });
        }, [searchTerm, options, optionLabel, optionValue]);

        const handleSelect = useCallback(
            (option) => {
                setSelected(option);
                closeBottomSheet();

                if (typeof onChange === 'function') {
                    onChange(option);
                }

                if (typeof onSelect === 'function') {
                    onSelect(option);
                }
            },
            [closeBottomSheet, onChange, onSelect]
        );

        const renderSelected = useCallback(() => {
            if (typeof selected === 'string') {
                if (humanize === true) {
                    return titleizeString(selected);
                }
                return selected;
            }

            if (typeof selected === 'number') {
                const match = options.find((option) => isObject(option) && typeof optionValue === 'string' && option[optionValue] === selected);
                const label = match && typeof optionLabel === 'string' ? match[optionLabel] : undefined;
                return typeof label === 'string' || typeof label === 'number' ? label : String(selected);
            }

            if (typeof optionLabel === 'string' && isObject(selected)) {
                return selected[optionLabel];
            }
        }, [selected, humanize, optionLabel, optionValue, options]);

        const handleBottomSheetPositionChange = useCallback(
            (fromIndex, toIndex) => {
                const isOpen = toIndex >= 0;

                if (typeof onBottomSheetPositionChanged === 'function') {
                    onBottomSheetPositionChanged(isOpen, fromIndex, toIndex);
                }

                if (isOpen === true && typeof onBottomSheetOpened === 'function') {
                    onBottomSheetOpened(isOpen, fromIndex, toIndex);
                }

                if (isOpen === false && typeof onBottomSheetClosed === 'function') {
                    onBottomSheetClosed(isOpen, fromIndex, toIndex);
                }
            },
            [onBottomSheetPositionChanged, onBottomSheetOpened, onBottomSheetClosed]
        );

        // A new component type on each render would remount the sheet during search.
        const renderBottomSheet = () => {
            return (
                <BottomSheet
                    ref={bottomSheetRef}
                    index={-1}
                    snapPoints={snapPoints}
                    onAnimate={handleBottomSheetPositionChange}
                    keyboardBehavior='extend'
                    keyboardBlurBehavior='none'
                    enableDynamicSizing={false}
                    enablePanDownToClose={true}
                    enableOverDrag={false}
                    style={{ flex: 1, width: '100%' }}
                    backgroundStyle={{ backgroundColor: theme.background.val, borderWidth: 1, borderColor: theme.borderColorWithShadow.val }}
                    handleIndicatorStyle={{ backgroundColor: theme.secondary.val }}
                >
                    {title && (
                        <YStack px='$3' pb='$3'>
                            <Text color='$textPrimary' fontSize={18}>
                                {title}
                            </Text>
                        </YStack>
                    )}
                    <YStack px='$2'>
                        <BottomSheetTextInput
                            ref={searchInputRef}
                            placeholder={searchPlaceholder}
                            onChangeText={setSearchTerm}
                            autoCapitalize={false}
                            autoComplete='off'
                            autoCorrect={false}
                            style={{
                                color: theme.textPrimary.val,
                                backgroundColor: theme.surface.val,
                                borderWidth: 1,
                                borderColor: theme.borderColor.val,
                                padding: 14,
                                borderRadius: 13,
                                fontSize: 13,
                                marginBottom: 10,
                            }}
                        />
                    </YStack>
                    <BottomSheetView
                        style={{ flex: 1, backgroundColor: theme.background.val, paddingHorizontal: 8, borderColor: theme.borderColorWithShadow.val, borderWidth: 1, borderTopWidth: 0 }}
                    >
                        <BottomSheetFlatList
                            data={filteredOptions}
                            keyExtractor={(_item, index) => String(index)}
                            renderItem={({ item, index }) => {
                                if (typeof renderOption === 'function') {
                                    return renderOption({ item, index, handleSelect });
                                }

                                return (
                                    <Button
                                        size='$4'
                                        onPress={() => handleSelect(typeof optionValue === 'string' ? item[optionValue] : item)}
                                        bg='$surface'
                                        justifyContent='space-between'
                                        space='$2'
                                        mb='$2'
                                        px='$3'
                                        hoverStyle={{
                                            scale: 0.9,
                                            opacity: 0.5,
                                        }}
                                        pressStyle={{
                                            scale: 0.9,
                                            opacity: 0.5,
                                        }}
                                    >
                                        <Text>{typeof optionLabel === 'string' ? item[optionLabel] : item}</Text>
                                    </Button>
                                );
                            }}
                        />
                    </BottomSheetView>
                </BottomSheet>
            );
        };

        return (
            <YStack>
                {virtual === false && (
                    <Button justifyContent='flex-start' textAlign='left' onPress={openBottomSheet} bg='$surface' borderWidth={1} borderColor='$borderColor' borderRadius='$5'>
                        {selected !== null && selected !== undefined && selected !== '' ? (
                            <Button.Text color='$textPrimary' fontSize={15}>
                                {renderSelected()}
                            </Button.Text>
                        ) : (
                            <Button.Text color='$textSecondary' fontSize={15}>
                                {placeholder}
                            </Button.Text>
                        )}
                    </Button>
                )}

                {renderInPlace === true ? (
                    renderBottomSheet()
                ) : (
                    <Portal hostName={portalHost}>
                        {renderBottomSheet()}
                    </Portal>
                )}
            </YStack>
        );
    }
);

export default BottomSheetSelect;

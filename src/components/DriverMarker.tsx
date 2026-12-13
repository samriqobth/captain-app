import React, { useRef, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import TrackingMarker from './TrackingMarker';
import useSocketClusterClient from '../hooks/use-socket-cluster-client';
import useEventBuffer from '../hooks/use-event-buffer';
import { parseTrackingCoordinates } from './tracking-coordinates';

const DriverMarker = ({ driver, onPositionChange, onHeadingChange, onMovement, ...props }) => {
    const markerRef = useRef();
    const handleEvent = useCallback((data) => {
        let movementData = { data };

        const position = parseTrackingCoordinates(data?.location?.coordinates);
        if (position) {
            const { latitude, longitude } = position;
            if (markerRef.current) {
                markerRef.current.move(latitude, longitude);
            }

            if (typeof onPositionChange === 'function') {
                onPositionChange({ latitude, longitude });
            }

            movementData = { ...movementData, coordinates: { latitude, longitude } };
        }

        if (typeof data?.heading === 'number' && Number.isFinite(data.heading)) {
            if (markerRef.current) {
                markerRef.current.rotate(data.heading);
            }

            if (typeof onHeadingChange === 'function') {
                onHeadingChange(data.heading);
            }

            movementData = { ...movementData, heading: data.heading };
        }

        if (typeof onMovement === 'function') {
            onMovement(movementData);
        }
    }, [onPositionChange, onHeadingChange, onMovement]);
    const { listen } = useSocketClusterClient();
    const { addEvent, clearEvents } = useEventBuffer(handleEvent);

    useFocusEffect(
        useCallback(() => {
            let disposed = false;
            let listener;
            const stop = (subscription) => Promise.resolve(subscription?.stop()).catch(() => console.warn('Unable to stop tracking subscription'));
            listen(`driver.${driver.id}`, (event) => {
                if (!disposed) addEvent(event);
            }).then((subscription) => {
                if (disposed) stop(subscription);
                else listener = subscription;
            }).catch(() => console.warn('Unable to subscribe to tracking events'));

            return () => {
                disposed = true;
                stop(listener);
                clearEvents();
            };
        }, [listen, driver.id, addEvent, clearEvents])
    );

    return (
        <TrackingMarker
            ref={markerRef}
            coordinate={{ latitude: driver.latitude, longitude: driver.longitude }}
            imageSource={{ uri: driver.getAttribute('vehicle_avatar') }}
            size={{ width: 50, height: 50 }}
            {...props}
        />
    );
};

export default DriverMarker;

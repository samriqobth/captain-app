import { useCallback, useEffect, useRef } from 'react';

type BufferedEvent = { created_at?: string; data?: unknown };

const eventTime = (event: BufferedEvent) => {
    const time = Date.parse(event.created_at ?? '');
    return Number.isFinite(time) ? time : 0;
};

/** Buffer socket events, preserving the existing one-second animation cadence. */
const useEventBuffer = (eventHandler: (data: unknown) => void, waitTime = 3000) => {
    const pending = useRef<BufferedEvent[]>([]);
    const batch = useRef<BufferedEvent[]>([]);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const active = useRef(false);
    const handler = useRef(eventHandler);
    useEffect(() => { handler.current = eventHandler; }, [eventHandler]);

    const addEvent = useCallback((event: BufferedEvent) => {
        if (active.current && event && event.data != null) pending.current.push(event);
    }, []);

    const clearEvents = useCallback(() => {
        pending.current = [];
        batch.current = [];
        if (timer.current !== null) clearTimeout(timer.current);
        timer.current = null;
    }, []);

    useEffect(() => {
        active.current = true;
        const next = () => {
            timer.current = null;
            if (!active.current) return;
            const event = batch.current.shift();
            if (!event) return;
            try {
                handler.current(event.data);
            } catch (error) {
                console.warn('Tracking event handler failed:', error);
            }
            // clearEvents may have been called by the handler itself.
            if (active.current && batch.current.length) timer.current = setTimeout(next, 1000);
        };
        const interval = setInterval(() => {
            if (!active.current || timer.current !== null || !pending.current.length) return;
            batch.current = pending.current.sort((a, b) => eventTime(a) - eventTime(b));
            pending.current = [];
            next();
        }, waitTime);

        return () => {
            active.current = false;
            clearInterval(interval);
            clearEvents();
        };
    }, [waitTime, clearEvents]);

    return { addEvent, clearEvents };
};

export default useEventBuffer;

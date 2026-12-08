import { describe, it, expect } from "vitest";
import { timeSlotDuration } from "../time";

describe('timeSlotDuration', () => {
    it('adds a slot within the same hour', () => {
        expect(timeSlotDuration('8:00', 40)).toBe('8:40');
    });

    it('carries on to the next hour', () => {
        expect(timeSlotDuration('8:40', 40)).toBe('9:20');
    });

    it('shows a full hour with 00', () => {
        expect(timeSlotDuration('8:00', 60)).toBe('9:00');
    });
    
    it('pads same single digit numers', () => {
        expect(timeSlotDuration('8:20', 45)).toBe('9:05');
    })

    it('accepts the duration as a string from an input', () => {
        expect(timeSlotDuration('8:00', '20')).toBe('8:20');
      });
    
      it('reads a leading-zero time like an <input type="time"> gives', () => {
        expect(timeSlotDuration('08:00', 30)).toBe('8:30');
      });
    
      it('goes past midnight instead of wrapping (known limitation)', () => {
        expect(timeSlotDuration('23:30', 40)).toBe('24:10');
      });
});
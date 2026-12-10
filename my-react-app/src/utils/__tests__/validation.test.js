import { describe, it, expect } from "vitest";
import { validateName } from "../validation";
const existingNames = ['Meow', 'Woof', 'Moo', 'Roar'];

describe('newItemValidation', () => {
    it('Rejects empty name', () => {
        expect(validateName('', existingNames)).toBe("Name can't be empty");
    });

    it('Rejects input exceeding max length', () => {
        expect(validateName('a'.repeat(21), existingNames)).toBe('Name must be 20 characters or fewer');
    });

    it('Rejects an existing name', () => {
        expect(validateName('Meow', existingNames)).toBe('That name is already used');
    });

    it('Rejects exisiting name with lower case', () => {
        expect(validateName('meow', existingNames)).toBe('That name is already used')
    });

    it('Accepts new valid name', () => {
        expect(validateName('new', existingNames)).toBe(null);
    });

    it('Rejects empty spaces', () => {
        expect(validateName('  ', existingNames)).toBe("Name can't be empty");
    });

    it('Accepts input at max length', () => {
        expect(validateName('a'.repeat(20), existingNames)).toBe(null);
    });

    it('Rejects existing name with spaces', () => {
        expect(validateName(' Meow ', existingNames)).toBe('That name is already used');
    });

    it('Accepts custom lenght input', () => {
        expect(validateName('a'.repeat(30), existingNames, 30)).toBeNull;
    });

});
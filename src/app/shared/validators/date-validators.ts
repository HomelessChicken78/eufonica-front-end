import { parseIsoDate } from '../utils/date.util';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function notFutureDateValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const inputDate = parseIsoDate(control.value);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    inputDate.setHours(0, 0, 0, 0);

    return inputDate > today ? { futureDate: true } : null;
  };
}

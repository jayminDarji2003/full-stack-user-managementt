import { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';
import { ApiClientError } from '@/types/api';

export interface MappedFormErrorResult {
  toastMessage: string;
  bannerMessage: string | null;
}

export function applyApiErrorToForm<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  allowedFields: readonly FieldPath<TFieldValues>[],
): MappedFormErrorResult {
  if (error instanceof ApiClientError) {
    const fieldKeys = Object.keys(error.fieldErrors);
    let mappedCount = 0;

    for (const key of fieldKeys) {
      if (allowedFields.includes(key as FieldPath<TFieldValues>)) {
        setError(key as FieldPath<TFieldValues>, {
          type: 'server',
          message: error.fieldErrors[key],
        });
        mappedCount += 1;
      }
    }

    if (
      error.kind === 'CONFLICT' &&
      mappedCount === 0 &&
      allowedFields.includes('email' as FieldPath<TFieldValues>)
    ) {
      setError('email' as FieldPath<TFieldValues>, {
        type: 'server',
        message: error.message,
      });
      mappedCount += 1;
    }

    return {
      toastMessage: error.message,
      bannerMessage: mappedCount === 0 ? error.message : null,
    };
  }

  const fallback = 'An unexpected error occurred. Please try again.';
  return {
    toastMessage: fallback,
    bannerMessage: fallback,
  };
}

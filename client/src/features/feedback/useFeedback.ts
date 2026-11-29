import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createFeedback, deleteFeedback, listFeedback } from './feedback-api';

const KEY = ['feedback'];
const DELETE_KEY = ['feedback', 'delete'];

export const useFeedbackList = () => useQuery({ queryKey: KEY, queryFn: listFeedback });

export function useSubmitFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFeedback,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

// Deletes can overlap, and useMutation's own state only follows the latest one.
// So pending ids come from every running delete, and the error is kept here.
export function useDeleteFeedback() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<Error | null>(null);
  const { mutate } = useMutation({
    mutationKey: DELETE_KEY,
    mutationFn: deleteFeedback,
    onMutate: () => setError(null),
    onError: (err) => setError(err),
    // Also after a failure: the item may already be gone.
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
  const deletingIds = useMutationState({
    filters: { mutationKey: DELETE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as number,
  });

  return { remove: mutate, deletingIds, error };
}

import { FeedbackForm } from '../features/feedback/FeedbackForm';
import { FeedbackList } from '../features/feedback/FeedbackList';
import { useDeleteFeedback, useFeedbackList } from '../features/feedback/useFeedback';

export function FeedbackPage() {
  const { data, isLoading, error } = useFeedbackList();
  const deletion = useDeleteFeedback();

  return (
    <main>
      <h1>Pulse</h1>
      <FeedbackForm />
      <FeedbackList
        items={data}
        isLoading={isLoading}
        error={error}
        onDelete={deletion.remove}
        deletingIds={deletion.deletingIds}
        deleteError={deletion.error}
      />
    </main>
  );
}

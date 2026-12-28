import { pageMetadata } from "@/i18n/pageMetadata";
import { TaskDetailView } from "@/features/tasks/components/TaskDetailView";

export const generateMetadata = () => pageMetadata("taskDetail");

export default async function TaskDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TaskDetailView taskId={id} />;
}

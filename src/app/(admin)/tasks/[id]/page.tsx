import type { Metadata } from "next";
import { TaskDetailView } from "@/features/tasks/components/TaskDetailView";

export const metadata: Metadata = {
  title: "Task Details | Boarding House",
  description: "Task details page in the Boarding House system",
};

export default async function TaskDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TaskDetailView taskId={id} />;
}

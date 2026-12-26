import { pageMetadata } from "@/i18n/pageMetadata";
import { TasksView } from "@/features/tasks/components/TasksView";

export const generateMetadata = () => pageMetadata("tasks");

export default function Tasks() {
  return <TasksView />;
}

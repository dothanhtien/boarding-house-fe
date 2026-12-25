import type { Metadata } from "next";
import { TasksView } from "@/features/tasks/components/TasksView";

export const metadata: Metadata = {
  title: "Tasks | Boarding House",
  description: "What the organization's staff still has to do",
};

export default function Tasks() {
  return <TasksView />;
}

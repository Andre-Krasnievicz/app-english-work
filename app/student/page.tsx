import HomeworkList from "@/components/HomeworkList";

export default function StudentHome() {
  return (
    <HomeworkList
      endpoint="/api/homeworks"
      basePath="/student/homework"
      pendingLabel="To do"
      doneLabel="Submitted"
      emptyText="No homework yet. When your teacher creates one, it shows up here."
    />
  );
}

import Link from "next/link";
import HomeworkList from "@/components/HomeworkList";

export default function TeacherHome() {
  return (
    <>
      <div className="head">
        <h2>Published homework</h2>
        <Link href="/teacher/new" className="btn primary">
          New homework
        </Link>
      </div>
      <HomeworkList
        endpoint="/api/teacher/homeworks"
        basePath="/teacher/homework"
        pendingLabel="Waiting for the student"
        doneLabel="Submitted"
        emptyText={
          <>
            No homework yet. <Link href="/teacher/new">Create the first one</Link>.
          </>
        }
      />
    </>
  );
}

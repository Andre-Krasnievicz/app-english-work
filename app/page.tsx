import Link from "next/link";

export default function Home() {
  return (
    <>
      <header className="top">
        <div className="wrap">
          <h1>
            English <mark>homework</mark>
          </h1>
          <p>Your teacher creates the homework, you answer it.</p>
        </div>
      </header>
      <main className="wrap">
        <div className="roles">
          <Link href="/student" className="roleCard">
            <h2>I&apos;m a student</h2>
            <p>See your pending homework, answer it and check your score.</p>
          </Link>
          <Link href="/teacher" className="roleCard">
            <h2>I&apos;m a teacher</h2>
            <p>Create homework by pasting the text, preview it and follow the submissions.</p>
          </Link>
        </div>
      </main>
    </>
  );
}

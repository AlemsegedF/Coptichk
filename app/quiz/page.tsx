import type { Metadata } from "next";
import QuizClient from "../components/QuizClient";

export const metadata: Metadata = { title: "Bible Quiz 聖經問答" };

export default function QuizPage() {
  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Bible Quiz <span lang="zh-Hant">聖經問答</span></h1>
        <span>5 questions</span>
      </div>
      <p className="churchIntro">
        Five short questions from the Verse of the Day collection. Tap an
        answer to check it straight away. 中文為草稿翻譯，待教會審閱。
      </p>
      <QuizClient />
    </main>
  );
}

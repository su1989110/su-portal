/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { books } from "@/lib/catalog";
import { getCourse, units, sectionKey, quizKey } from "@/lib/courses";
import type { loadProgress } from "@/lib/learning";

type P = Awaited<ReturnType<typeof loadProgress>>;

export default function Shelf({ done, best }: P) {
  return (
    <div className="shelf">
      {books.map((b) => {
        const course = b.course ? getCourse(b.course) : null;
        const ready = course ? units(course).filter((u) => u.ready) : [];
        const cover = (
          <>
            <img src={b.img} alt="" style={{ objectPosition: b.pos }} />
            <div className="veil" />
            <div className="in">
              <div className="bk">{b.chapter}</div>
              <div className="bt">{b.title}</div>
              <div className="st">{b.subtitle}</div>
            </div>
          </>
        );
        return (
          <div key={b.key}>
            {course
              ? <Link className={`book${b.dark ? " dk" : ""}`} href={`/course/${course.key}/intro`}>{cover}</Link>
              : <div className={`book${b.dark ? " dk" : ""}`}>{cover}</div>}
            <div className="units">
              <ul aria-label={`${b.title}單元`}>
                {!course || ready.length === 0
                  ? <li><span>尚無單元</span><span className="soon">皮膚、微整完成後開始</span></li>
                  : ready.map((u) => {
                      const secs = course.content.units[String(u.no)].sections;
                      const read = secs.filter((_, n) => done.has(sectionKey(course.key, u.no, n + 1))).length;
                      const q = best[quizKey(course.key, u.no)];
                      const status = q?.passed && read === secs.length ? "已完成 ✓" : q ? `測驗 ${q.best} 分` : `已讀 ${read}／${secs.length}`;
                      return (
                        <li key={u.no}>
                          <Link href={`/course/${course.key}/${u.no}/1`}>單元 {u.no}｜{u.title}</Link>
                          <span className={`soon${q?.passed ? " ok" : ""}`}>{status}</span>
                        </li>
                      );
                    })}
                {course && <li><span className="soon">共 {course.plan.length} 單元，陸續上架</span><span /></li>}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

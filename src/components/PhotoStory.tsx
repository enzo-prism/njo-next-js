import Image from "next/image";

export type PhotoMoment = {
  id: string;
  title: string;
  text: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function PhotoStory({ moments }: { moments: PhotoMoment[] }) {
  return (
    <div className="divide-y divide-slate-200">
      {moments.map((item, index) => (
        <section
          key={item.id}
          id={item.id}
          aria-labelledby={item.id + "-heading"}
          className="grid scroll-mt-32 items-center gap-6 py-9 first:pt-0 sm:grid-cols-5 sm:gap-9"
        >
          <div className="space-y-3 sm:col-span-2">
            <h2 id={item.id + "-heading"} className="text-2xl font-semibold leading-tight tracking-tight">
              <a href={"#" + item.id} className="underline-offset-4 hover:underline">
                {item.title}
              </a>
            </h2>
            <p className="text-lg leading-relaxed text-slate-700">{item.text}</p>
          </div>
          <a
            href={item.src}
            aria-label={"Open full photo for " + item.title}
            className={"block overflow-hidden rounded-2xl shadow-sm sm:col-span-3 " + (index % 2 === 0 ? "sm:order-first" : "")}
          >
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes="(min-width: 960px) 520px, (min-width: 640px) 55vw, 100vw"
              className="h-auto w-full object-contain"
              priority={index === 0}
            />
          </a>
        </section>
      ))}
    </div>
  );
}

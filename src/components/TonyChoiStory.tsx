import Image from "next/image";
import Link from "next/link";

const socialLinks = [
  {
    href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02SZKeruTupenegWALaEeKaLfF1yUdm4jQVhchqv774TmpXHHNdzLe46ZLRpNHWRJCl&id=61585387898445",
    label: "Facebook"
  },
  {
    href: "https://www.instagram.com/p/Dg-2IAmRs6z/",
    label: "Instagram"
  },
  {
    href: "https://www.linkedin.com/feed/update/urn:li:share:7538643969971269632/",
    label: "LinkedIn"
  }
];

export function TonyChoiStory() {
  return (
    <div className="mt-6 space-y-4 text-center">
      <Link href="/blog/tony-choi-practice-sale" className="block font-medium underline underline-offset-4">
        <Image
          src="/media/stories/tony-choi.png"
          alt="Tony Choi’s practice sale testimonial card"
          width={1080}
          height={1080}
          sizes="(max-width: 512px) 85vw, 448px"
          className="mx-auto mb-4 h-auto w-full max-w-md rounded-xl"
        />
        Read Dr. Njo’s post about Tony Choi
      </Link>
      <div className="flex flex-wrap justify-center gap-x-5">
        {socialLinks.map(({ href, label }) => (
          <a key={href} href={href} className="py-2 underline underline-offset-4" target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}

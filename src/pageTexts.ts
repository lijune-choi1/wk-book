export const PAGE_TEXTS: string[] = [
  `LI JUNE CHOI
CREATIVE RESIDENCY APPLICATION/
DESIGN PORTFOLIO
W+K
2026
HISTORY OF THE WORLD · NAME · TRIANGLE`,

  `Three prompts:
Tell us about yourself.
Explain the entire history of the universe as briefly as possible.
Make a triangle.

Conveniently, I have three syllables in my name that makes a triangle, tells my story, and explains the history of the world.`,

  ``,

  `Cui means the high place—the pinnacle.

I'm interested in the point where an idea becomes exact: the spacing between letters, the emotional temperature of an image, and the difference between something that feels premium and something that is merely expensive.`,

  ``,

  `Motorola Valentine Campaign

I transformed the Motorola batwing into a tactile, heart-like object rather than relying on conventional Valentine imagery. I led the visual concept and developed the direction across campaign formats for marketing review.`,

  ``,

  `Li means intelligence.

I use creativity to navigate the world, mostly because the world does not come with a very helpful user manual. As a brand designer with product experience, I'm interested in how people move, what they notice, what they ignore, and why a button, a color, or a sentence can make someone feel something before they know why.`,

  ``,

  `Gat: Reframing a Traditional Form

I translated the silhouette and construction of the Korean gat into a contemporary identity system, asking how a historic object could communicate with a modern audience without losing its cultural specificity.`,

  ``,

  `Zhun means order.

Order is important because, left alone, everything eventually becomes chaos: cities, inboxes, group projects, civilization, Figma files.

Design, to me, is the act of finding structure before everything collapses into twelve unnamed layers and one final_final_v7 file.`,

  ``,

  `A System Built from One Shape

I used a modular triangle to control typography, composition, and campaign variation, allowing each application to feel different while remaining part of one visual language.`,

  ``,

  `And maybe that is also the shortest history of the universe.

First, there was nothing.
Then there something rises.
Then everything started expanding, which honestly feels relatable.
Matter formed. Stars burned. Planets cooled.
Then, human rise to the pinnacle.
They discovered then understood fire, tools, language, and agriculture.
Then, they bring order through government, war, religion, capitalism, advertising, and eventually the skip ad button.

Again and again, the triangle repeats:
Something rises to the pinnacle.
Someone understands it.
Someone tries to organize it.`,

  `Cui. Li. Zhun.
The pinnacle. The intelligence. The order.
That triangle makes my name.

Aim high. Understand deeply. Give complexity a shape.

My name is a triangle.
My work is what happens inside it.`,

  `Thank you for viewing,
check my contact below.

lijcdesign001@gmail.com
lijune.cargo.site`,

  ``,
]

export function textForPages(pages: number[]): string {
  const parts = pages
    .map((n) => PAGE_TEXTS[n - 1]?.trim() ?? '')
    .filter(Boolean)
  return parts.join('\n\n')
}

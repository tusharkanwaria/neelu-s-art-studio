// Neelu's works, bundled with the site. Generated from her photos, the portfolio PDF
// and her CV. Shown whenever the database has no paintings yet; from the studio she
// copies them in with one tap, then sets prices, names and sizes there.
// Titles of works she has not named yet are plain descriptions she can change.
import type { Artwork } from "./artworks";
import imgGodsAndFaces from "@/assets/works/gods-and-faces.jpg";
import imgGodsAndFacesSm from "@/assets/works/gods-and-faces-sm.jpg";
import imgRedOval from "@/assets/works/red-oval.jpg";
import imgRedOvalSm from "@/assets/works/red-oval-sm.jpg";
import imgGreenCircle from "@/assets/works/green-circle.jpg";
import imgGreenCircleSm from "@/assets/works/green-circle-sm.jpg";
import imgCircleBlueHand from "@/assets/works/circle-blue-hand.jpg";
import imgCircleBlueHandSm from "@/assets/works/circle-blue-hand-sm.jpg";
import imgHeadOfManyColours from "@/assets/works/head-of-many-colours.jpg";
import imgHeadOfManyColoursSm from "@/assets/works/head-of-many-colours-sm.jpg";
import imgFaces54 from "@/assets/works/faces-54.jpg";
import imgFaces54Sm from "@/assets/works/faces-54-sm.jpg";
import imgThreads from "@/assets/works/threads.jpg";
import imgThreadsSm from "@/assets/works/threads-sm.jpg";
import imgTreeOfFaces from "@/assets/works/tree-of-faces.jpg";
import imgTreeOfFacesSm from "@/assets/works/tree-of-faces-sm.jpg";
import imgFacesOfCommonWomen from "@/assets/works/faces-of-common-women.jpg";
import imgHeadRed from "@/assets/works/head-red.jpg";
import imgHeadRedSm from "@/assets/works/head-red-sm.jpg";
import imgHandsAmongFaces from "@/assets/works/hands-among-faces.jpg";
import imgHandsAmongFacesSm from "@/assets/works/hands-among-faces-sm.jpg";
import imgBlueShelves from "@/assets/works/blue-shelves.jpg";
import imgShelvesWithNames from "@/assets/works/shelves-with-names.jpg";
import imgShelvesWithNamesSm from "@/assets/works/shelves-with-names-sm.jpg";
import imgCrowd from "@/assets/works/crowd.jpg";
import imgCrowdSm from "@/assets/works/crowd-sm.jpg";
import imgFacesBlackWhite from "@/assets/works/faces-black-white.jpg";
import imgFacesBlackWhiteSm from "@/assets/works/faces-black-white-sm.jpg";
import imgBlueSigns from "@/assets/works/blue-signs.jpg";
import imgBlueSignsSm from "@/assets/works/blue-signs-sm.jpg";
import imgPinkCircle from "@/assets/works/pink-circle.jpg";
import imgPinkCircleSm from "@/assets/works/pink-circle-sm.jpg";
import imgFourFaces from "@/assets/works/four-faces.jpg";
import imgFourFacesSm from "@/assets/works/four-faces-sm.jpg";
import imgHeadWhite from "@/assets/works/head-white.jpg";
import imgHeadWhiteSm from "@/assets/works/head-white-sm.jpg";
import imgCrowdBlackWhite from "@/assets/works/crowd-black-white.jpg";
import imgWomanRedBindi from "@/assets/works/woman-red-bindi.jpg";
import imgSixFaces from "@/assets/works/six-faces.jpg";
import imgSixFacesSm from "@/assets/works/six-faces-sm.jpg";
import imgWhiteFacesOval from "@/assets/works/white-faces-oval.jpg";
import imgWhiteFacesOvalSm from "@/assets/works/white-faces-oval-sm.jpg";
import imgHeadOchre from "@/assets/works/head-ochre.jpg";
import imgHeadMadeOfFaces from "@/assets/works/head-made-of-faces.jpg";
import imgHeadMadeOfFacesSm from "@/assets/works/head-made-of-faces-sm.jpg";
import imgBlackWhiteSilhouette from "@/assets/works/black-white-silhouette.jpg";
import imgBlackWhiteSilhouetteSm from "@/assets/works/black-white-silhouette-sm.jpg";
import imgGoldenFaces from "@/assets/works/golden-faces.jpg";
import imgGoldenFacesSm from "@/assets/works/golden-faces-sm.jpg";
import imgFieldOfFaces from "@/assets/works/field-of-faces.jpg";
import imgFieldOfFacesSm from "@/assets/works/field-of-faces-sm.jpg";
import imgFaceInTheDark from "@/assets/works/face-in-the-dark.jpg";
import imgFaceInTheDarkSm from "@/assets/works/face-in-the-dark-sm.jpg";
import imgFiguresInWhite from "@/assets/works/figures-in-white.jpg";
import imgFiguresInWhiteSm from "@/assets/works/figures-in-white-sm.jpg";
import imgBlueFaces from "@/assets/works/blue-faces.jpg";
import imgBlueFacesSm from "@/assets/works/blue-faces-sm.jpg";
import imgOvalOfFaces from "@/assets/works/oval-of-faces.jpg";
import imgOvalOfFacesSm from "@/assets/works/oval-of-faces-sm.jpg";
import imgYellowFace from "@/assets/works/yellow-face.jpg";
import imgYellowFaceSm from "@/assets/works/yellow-face-sm.jpg";
import imgFaceInLines from "@/assets/works/face-in-lines.jpg";
import imgFaceInLinesSm from "@/assets/works/face-in-lines-sm.jpg";
import imgFaceInPink from "@/assets/works/face-in-pink.jpg";
import imgFaceInPinkSm from "@/assets/works/face-in-pink-sm.jpg";
import imgBlueFaceInShadow from "@/assets/works/blue-face-in-shadow.jpg";
import imgBlueFaceInShadowSm from "@/assets/works/blue-face-in-shadow-sm.jpg";
import imgSpiralOfFaces from "@/assets/works/spiral-of-faces.jpg";
import imgSpiralOfFacesSm from "@/assets/works/spiral-of-faces-sm.jpg";
import imgFacesBlueOrange from "@/assets/works/faces-blue-orange.jpg";
import imgFacesBlueOrangeSm from "@/assets/works/faces-blue-orange-sm.jpg";
import imgHeadOnNotebookPaper from "@/assets/works/head-on-notebook-paper.jpg";
import imgHeadOnNotebookPaperSm from "@/assets/works/head-on-notebook-paper-sm.jpg";
import imgOrangeOval from "@/assets/works/orange-oval.jpg";
import imgOrangeOvalSm from "@/assets/works/orange-oval-sm.jpg";
import imgFaceManyColours from "@/assets/works/face-many-colours.jpg";
import imgFaceManyColoursSm from "@/assets/works/face-many-colours-sm.jpg";
import imgFacesWithRoots from "@/assets/works/faces-with-roots.jpg";
import imgFacesWithRootsSm from "@/assets/works/faces-with-roots-sm.jpg";
import imgHeadBrightColour from "@/assets/works/head-bright-colour.jpg";
import imgGreenHead from "@/assets/works/green-head.jpg";
import imgWomanBlackWhite from "@/assets/works/woman-black-white.jpg";
import imgFaceInPurple from "@/assets/works/face-in-purple.jpg";
import imgGoldenOval from "@/assets/works/golden-oval.jpg";
import imgWomanInBlue from "@/assets/works/woman-in-blue.jpg";
import imgWomanInBlueSm from "@/assets/works/woman-in-blue-sm.jpg";
import imgTwoHeads from "@/assets/works/two-heads.jpg";
import imgRedDot from "@/assets/works/red-dot.jpg";
import imgRedDotSm from "@/assets/works/red-dot-sm.jpg";
import imgFiveHeads from "@/assets/works/five-heads.jpg";
import imgFiveHeadsSm from "@/assets/works/five-heads-sm.jpg";
import imgRowsOfFaces from "@/assets/works/rows-of-faces.jpg";
import imgRowsOfFacesSm from "@/assets/works/rows-of-faces-sm.jpg";
import imgFacesInOrange from "@/assets/works/faces-in-orange.jpg";

const IN = 2.54;
const A3 = { height_cm: 42, width_cm: 29.7 };
const r1 = (n?: number | null) => (n == null ? n : Math.round(n * 10) / 10);

export const CATALOGUE: Artwork[] = (
  [
    { id: "work-gods-and-faces", title: "Gods and Faces", year: 2026, medium: "", size: "", framing: "", description: "Deities and small faces drawn in white on a deep red-brown ground, with strings of red and white faces across the centre.", price: null, status: "available", image_url: imgGodsAndFaces, image_sm_url: imgGodsAndFacesSm, image_w: 1289, image_h: 1600 },
    { id: "work-red-oval", title: "Red Oval", year: 2026, medium: "", size: "", framing: "", description: "A red oval over a dense grid of small white figures, animals and signs on black.", price: null, status: "available", image_url: imgRedOval, image_sm_url: imgRedOvalSm, image_w: 1203, image_h: 1600 },
    { id: "work-green-circle", title: "Green Circle", year: 2026, medium: "", size: "", framing: "", description: "Rings of hundreds of small faces around a red centre on a green ground, crossed by a band of coloured threads.", price: null, status: "available", image_url: imgGreenCircle, image_sm_url: imgGreenCircleSm, image_w: 1600, image_h: 1134 },
    { id: "work-circle-blue-hand", title: "Circle with a Blue Hand", medium: "", size: "", framing: "", description: "Rings of white faces around a blue hand, on a red ground scattered with red faces.", price: null, status: "available", image_url: imgCircleBlueHand, image_sm_url: imgCircleBlueHandSm, image_w: 1600, image_h: 1121 },
    { id: "work-head-of-many-colours", title: "Head of Many Colours", medium: "", size: "", framing: "", description: "A head and shoulders built from hundreds of small coloured faces on black.", price: null, status: "available", image_url: imgHeadOfManyColours, image_sm_url: imgHeadOfManyColoursSm, image_w: 1270, image_h: 1600 },
    { id: "work-faces-54", title: "Fifty-Four Faces", medium: "Acrylic on Canvas", size: "", height_cm: 22 * IN, width_cm: 24 * IN, framing: "", description: "Fifty-four small faces, each in its own colour and its own mood, set in rows on a dark ground.", price: null, status: "available", image_url: imgFaces54, image_sm_url: imgFaces54Sm, image_w: 1600, image_h: 1109 },
    { id: "work-threads", title: "Threads", medium: "Charcoal on Paper", size: "", height_cm: 28 * IN, width_cm: 24 * IN, framing: "", description: "A field of tiny figures in white charcoal, crossed by coloured threads that meet at one dark centre.", price: null, status: "available", image_url: imgThreads, image_sm_url: imgThreadsSm, image_w: 1260, image_h: 1600 },
    { id: "work-tree-of-faces", title: "Tree of Faces", medium: "", size: "", framing: "", description: "A tree rising out of a crowd of white faces, on black and green.", price: null, status: "available", image_url: imgTreeOfFaces, image_sm_url: imgTreeOfFacesSm, image_w: 1196, image_h: 1544 },
    { id: "work-faces-of-common-women", title: "Faces of Common Women", medium: "Acrylic on Canvas", size: "", framing: "", description: "Six yellow faces marked with red, on a dark green ground.", price: null, status: "available", image_url: imgFacesOfCommonWomen, image_w: 653, image_h: 516 },
    { id: "work-head-red", title: "Head in Red", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A head built from palette-knife strokes of red, black and white.", price: null, status: "available", image_url: imgHeadRed, image_sm_url: imgHeadRedSm, image_w: 1114, image_h: 1600 },
    { id: "work-hands-among-faces", title: "Hands among Faces", medium: "", size: "", framing: "", description: "Hands reaching up through a circle of green faces, ringed by red faces.", price: null, status: "available", image_url: imgHandsAmongFaces, image_sm_url: imgHandsAmongFacesSm, image_w: 1100, image_h: 1397 },
    { id: "work-blue-shelves", title: "Blue Shelves", medium: "", size: "", framing: "", description: "Rows of small pale heads on shelves, in deep blue.", price: null, status: "available", image_url: imgBlueShelves, image_w: 947, image_h: 929 },
    { id: "work-shelves-with-names", title: "Shelves with Names", medium: "", size: "", framing: "", description: "Rows of heads on shelves, each shelf labelled with names in Hindi.", price: null, status: "available", image_url: imgShelvesWithNames, image_sm_url: imgShelvesWithNamesSm, image_w: 1127, image_h: 1600 },
    { id: "work-crowd", title: "The Crowd", medium: "Charcoal on Paper", size: "A3", ...A3, framing: "", description: "Faces pressed together inside one oval, lit out of a black ground.", price: null, status: "available", image_url: imgCrowd, image_sm_url: imgCrowdSm, image_w: 934, image_h: 1220 },
    { id: "work-faces-black-white", title: "Faces in Black and White", year: 2026, medium: "", size: "", framing: "", description: "Faces swirled in black and white paint on a white ground.", price: null, status: "available", image_url: imgFacesBlackWhite, image_sm_url: imgFacesBlackWhiteSm, image_w: 1048, image_h: 1569 },
    { id: "work-blue-signs", title: "Blue Signs", medium: "", size: "", framing: "", description: "A grid of small figures and signs in blue, with a pale circle at its heart.", price: null, status: "available", image_url: imgBlueSigns, image_sm_url: imgBlueSignsSm, image_w: 1200, image_h: 1600 },
    { id: "work-pink-circle", title: "Pink Circle", medium: "", size: "", framing: "", description: "A circle of white and black forms on a field of pink dots.", price: null, status: "available", image_url: imgPinkCircle, image_sm_url: imgPinkCircleSm, image_w: 1011, image_h: 1338 },
    { id: "work-four-faces", title: "Four Faces", medium: "", size: "", framing: "", description: "Four faces in red and green squares at the centre of layered, textured fields.", price: null, status: "available", image_url: imgFourFaces, image_sm_url: imgFourFacesSm, image_w: 1390, image_h: 1376 },
    { id: "work-head-white", title: "Head in White", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A single head in thick black and white paint, turned away into light.", price: null, status: "available", image_url: imgHeadWhite, image_sm_url: imgHeadWhiteSm, image_w: 986, image_h: 1600 },
    { id: "work-crowd-black-white", title: "Crowd in Black and White", medium: "", size: "", framing: "", description: "A round crowd of faces inside streaks of black and white paint.", price: null, status: "available", image_url: imgCrowdBlackWhite, image_w: 670, image_h: 926 },
    { id: "work-woman-red-bindi", title: "Woman with a Red Bindi", medium: "", size: "", framing: "", description: "A woman's face, framed by borders of faces and figures.", price: null, status: "available", image_url: imgWomanRedBindi, image_w: 930, image_h: 657 },
    { id: "work-six-faces", title: "Six Faces", year: 2016, medium: "Acrylic on Paper", size: "", height_cm: 48 * IN, width_cm: 24 * IN, framing: "Framed", description: "Six faces drifting through layers of green, rose and ochre.", price: null, status: "available", image_url: imgSixFaces, image_sm_url: imgSixFacesSm, image_w: 690, image_h: 1276 },
    { id: "work-white-faces-oval", title: "White Faces in an Oval", year: 2018, medium: "", size: "", framing: "", description: "Pale faces gathered in an oval on black, with fine coloured lines.", price: null, status: "available", image_url: imgWhiteFacesOval, image_sm_url: imgWhiteFacesOvalSm, image_w: 1236, image_h: 1600 },
    { id: "work-head-ochre", title: "Ochre Head", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A quiet ochre face framed by a dark sweep of hair.", price: null, status: "available", image_url: imgHeadOchre, image_w: 770, image_h: 1080 },
    { id: "work-head-made-of-faces", title: "Head Made of Faces", medium: "", size: "", framing: "", description: "The silhouette of a head and neck filled with small grey faces.", price: null, status: "available", image_url: imgHeadMadeOfFaces, image_sm_url: imgHeadMadeOfFacesSm, image_w: 1197, image_h: 1600 },
    { id: "work-black-white-silhouette", title: "Black and White Silhouette", medium: "", size: "", framing: "", description: "A head in black and white texture on a white ground.", price: null, status: "available", image_url: imgBlackWhiteSilhouette, image_sm_url: imgBlackWhiteSilhouetteSm, image_w: 1151, image_h: 1600 },
    { id: "work-golden-faces", title: "Golden Faces", medium: "", size: "", framing: "", description: "Eight pale faces among many smaller faces in red and gold.", price: null, status: "available", image_url: imgGoldenFaces, image_sm_url: imgGoldenFacesSm, image_w: 1068, image_h: 1600 },
    { id: "work-field-of-faces", title: "Field of Faces", medium: "", size: "", framing: "", description: "Small white faces filling the whole surface.", price: null, status: "available", image_url: imgFieldOfFaces, image_sm_url: imgFieldOfFacesSm, image_w: 1200, image_h: 1600 },
    { id: "work-face-in-the-dark", title: "Face in the Dark", medium: "", size: "", framing: "", description: "A dark head made of small swirling marks.", price: null, status: "available", image_url: imgFaceInTheDark, image_sm_url: imgFaceInTheDarkSm, image_w: 1140, image_h: 1600 },
    { id: "work-figures-in-white", title: "Figures in White", medium: "", size: "", framing: "", description: "Thin white figures with raised arms, on black.", price: null, status: "available", image_url: imgFiguresInWhite, image_sm_url: imgFiguresInWhiteSm, image_w: 1200, image_h: 1600 },
    { id: "work-blue-faces", title: "Blue Faces", medium: "", size: "", framing: "", description: "A cluster of pale blue faces on yellow.", price: null, status: "available", image_url: imgBlueFaces, image_sm_url: imgBlueFacesSm, image_w: 1206, image_h: 1600 },
    { id: "work-oval-of-faces", title: "Oval of Faces", medium: "", size: "", framing: "", description: "Small white faces crowded into an oval on black.", price: null, status: "available", image_url: imgOvalOfFaces, image_sm_url: imgOvalOfFacesSm, image_w: 1187, image_h: 1600 },
    { id: "work-yellow-face", title: "Yellow Face", medium: "", size: "", framing: "", description: "A large yellow face outlined in dark blue.", price: null, status: "available", image_url: imgYellowFace, image_sm_url: imgYellowFaceSm, image_w: 1287, image_h: 1600 },
    { id: "work-face-in-lines", title: "Face in Lines", medium: "", size: "", framing: "", description: "A face and hair drawn in dense black lines on white.", price: null, status: "available", image_url: imgFaceInLines, image_sm_url: imgFaceInLinesSm, image_w: 1200, image_h: 1600 },
    { id: "work-face-in-pink", title: "Face in Pink", medium: "", size: "", framing: "", description: "A face in pinks, greens and white over a dark ground.", price: null, status: "available", image_url: imgFaceInPink, image_sm_url: imgFaceInPinkSm, image_w: 1309, image_h: 1600 },
    { id: "work-blue-face-in-shadow", title: "Blue Face in Shadow", medium: "", size: "", framing: "", description: "A dark face drawn with blue and gold lines.", price: null, status: "available", image_url: imgBlueFaceInShadow, image_sm_url: imgBlueFaceInShadowSm, image_w: 1221, image_h: 1600 },
    { id: "work-spiral-of-faces", title: "Spiral of Faces", medium: "", size: "", framing: "", description: "Pale faces arranged in a squared spiral on black.", price: null, status: "available", image_url: imgSpiralOfFaces, image_sm_url: imgSpiralOfFacesSm, image_w: 1562, image_h: 1600 },
    { id: "work-faces-blue-orange", title: "Faces in Blue and Orange", medium: "", size: "", framing: "", description: "Orange faces among strokes of blue.", price: null, status: "available", image_url: imgFacesBlueOrange, image_sm_url: imgFacesBlueOrangeSm, image_w: 1600, image_h: 1561 },
    { id: "work-head-on-notebook-paper", title: "Head on Notebook Paper", medium: "", size: "", framing: "", description: "A head of crossed grey strokes and coloured dots, on lined paper.", price: null, status: "available", image_url: imgHeadOnNotebookPaper, image_sm_url: imgHeadOnNotebookPaperSm, image_w: 1352, image_h: 1600 },
    { id: "work-orange-oval", title: "Orange Oval", medium: "", size: "", framing: "", description: "An oval of tangled orange lines on dark grey.", price: null, status: "available", image_url: imgOrangeOval, image_sm_url: imgOrangeOvalSm, image_w: 1249, image_h: 1600 },
    { id: "work-face-many-colours", title: "Face in Many Colours", medium: "", size: "", framing: "", description: "A face in streaks of many colours on white.", price: null, status: "available", image_url: imgFaceManyColours, image_sm_url: imgFaceManyColoursSm, image_w: 1065, image_h: 1277 },
    { id: "work-faces-with-roots", title: "Faces with Roots", medium: "", size: "", framing: "", description: "A mass of white faces with roots hanging below.", price: null, status: "available", image_url: imgFacesWithRoots, image_sm_url: imgFacesWithRootsSm, image_w: 1165, image_h: 1600 },
    { id: "work-head-bright-colour", title: "Head in Bright Colour", medium: "", size: "", framing: "", description: "A head in bands of blue, pink and yellow.", price: null, status: "available", image_url: imgHeadBrightColour, image_w: 720, image_h: 720 },
    { id: "work-green-head", title: "Green Head", medium: "", size: "", framing: "", description: "A head in thick green strokes.", price: null, status: "available", image_url: imgGreenHead, image_w: 715, image_h: 1002 },
    { id: "work-woman-black-white", title: "Woman in Black and White", medium: "", size: "", framing: "", description: "A woman's face emerging from black and white paint.", price: null, status: "available", image_url: imgWomanBlackWhite, image_w: 725, image_h: 1080 },
    { id: "work-face-in-purple", title: "Face in Purple", medium: "", size: "", framing: "", description: "A face in purple strokes on white.", price: null, status: "available", image_url: imgFaceInPurple, image_w: 806, image_h: 1080 },
    { id: "work-golden-oval", title: "Golden Oval", medium: "", size: "", framing: "", description: "An oval of yellow, orange and green.", price: null, status: "available", image_url: imgGoldenOval, image_w: 705, image_h: 1030 },
    { id: "work-woman-in-blue", title: "Woman in Blue", medium: "", size: "", framing: "", description: "A woman's face in blues.", price: null, status: "available", image_url: imgWomanInBlue, image_sm_url: imgWomanInBlueSm, image_w: 929, image_h: 1272 },
    { id: "work-two-heads", title: "Two Heads", medium: "", size: "", framing: "", description: "Two heads side by side, one blue and one white.", price: null, status: "available", image_url: imgTwoHeads, image_w: 770, image_h: 770 },
    { id: "work-red-dot", title: "Red Dot", medium: "", size: "", framing: "", description: "White figures tangled on black, with a single red dot.", price: null, status: "available", image_url: imgRedDot, image_sm_url: imgRedDotSm, image_w: 1317, image_h: 1600 },
    { id: "work-five-heads", title: "Five Heads in Colour", medium: "", size: "", framing: "", description: "Five bright heads in a row against blue and green.", price: null, status: "available", image_url: imgFiveHeads, image_sm_url: imgFiveHeadsSm, image_w: 1600, image_h: 1135 },
    { id: "work-rows-of-faces", title: "Rows of Faces", medium: "", size: "", framing: "", description: "Rows of faces in black and white.", price: null, status: "available", image_url: imgRowsOfFaces, image_sm_url: imgRowsOfFacesSm, image_w: 1600, image_h: 1243 },
    { id: "work-faces-in-orange", title: "Faces in Orange", medium: "", size: "", framing: "", description: "Faces within an orange oval on black.", price: null, status: "available", image_url: imgFacesInOrange, image_w: 864, image_h: 1099 },
  ] as Artwork[]
).map((a) => ({ ...a, height_cm: r1(a.height_cm), width_cm: r1(a.width_cm) }));

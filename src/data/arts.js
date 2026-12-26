// Optional per-artwork field: instagramLink (URL of the Instagram post) shows a "View on Instagram" link in the popup
// The link is only rendered when VITE_SHOW_INSTAGRAM=true
// Optional per-artwork field: hidden: true keeps the artwork in this file but hides it from the gallery
// Optional per-artwork field: heroPinned: true always shows it as a print on the Home hero
// Optional per-artwork field: featured: true puts it in the Home hero's random pick; with none marked, any other visible painting can appear
let artCategories = [
  {
    name: "Horse Painting",
    description: "Acrylic Painting",
    heroPinned: true,
    image:
      "https://drive.google.com/thumbnail?id=1I5Q36Dehi-SugzCd0pWuv8XmmpyZtDiW&sz=w700-h700",
    creationDate: "July 10, 2022",
    instagramLink: "https://www.instagram.com/p/Cf2-gatI9Bx/",
  },
  {
    name: "Landscape · Sept 2023",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1sXrwe09hRJSymww4QL_1WBXhXdeiYfvg&sz=w900-h900",
    creationDate: "Sept 22, 2023",
    instagramLink: "https://www.instagram.com/p/CxmhRTGvvc0/",
  },
  {
    name: "Landscape · Nov 2024",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1sLJhUHrac1jPvLgCqNVS3-bBPXUhXr6W&sz=w900-h900",
    creationDate: "Nov 03, 2024",
    instagramLink: "https://www.instagram.com/p/DCww4QJthgE/",
  },
  {
    name: "Vancouver, Canada",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1YApciPfD4WZi-Vq84X_D4_4Chjkap_5T&sz=w900-h900",
    creationDate: "Dec 31, 2022",
    instagramLink: "https://www.instagram.com/p/Cm3N9S9vZU7/",
  },
  {
    name: "Landscape · Apr 2024",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1mqVoWHW5kKqhKVbsyX_KmKi-gBG9fvKg&sz=w900-h900",
    creationDate: "Apr 14, 2024",
    instagramLink: "https://www.instagram.com/p/C5z0fw0obmn/",
  },
  {
    name: "Landscape · Apr 2023",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Y4hRdxwSqRpUlB29NhMgJD_3JuWRTZOE&sz=w900-h900",
    creationDate: "Apr 17, 2023",
    instagramLink: "https://www.instagram.com/p/CrK2pIFvqpf/",
  },
  {
    name: "Calm and Misty Morning",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Y0nLiskvZNhpsHW7sFJaBCkJvI8znLU9&sz=w900-h900",
    creationDate: "Apr 09, 2022",
  },
  {
    name: "Himalayan View Point from Naina Peak, Nainital",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Xt-oaMDf3oGiouoruyb_1FkWLZ-bt2KX&sz=w900-h900",
    creationDate: "Mar 06, 2022",
  },
  {
    name: "Landscape · Dec 2021",
    description: "Water Color Painting",
    image:
      "https://drive.google.com/thumbnail?id=1XgaWU1hgiZai8lvQ99avyM4zS_WcfBGf&sz=w900-h900",
    creationDate: "Dec 26, 2021",
  },
  {
    name: "My First Acrylic Painting",
    description: "Acrylic Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Xs4pJtvobOOGqKaZzeJRTLpToZX3P3qp&sz=w900-h900",
    creationDate: "Jan 30, 2022",
  },
  {
    name: "Winter Vibes",
    description: "Water Color Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Xc__cOGKvnfwbA80gRWWSZl4L3g_sTdJ&sz=w900-h900",
    creationDate: "Dec 14, 2021",
  },
  {
    name: "My First Digital Painting",
    description: "Digital Painting on IPad",
    image:
      "https://drive.google.com/thumbnail?id=1So5vjU0erQVAVvt9Jciw3j-6TLHi5U-R&sz=w900-h900",
    creationDate: "Aug 28, 2024",
  },
  {
    name: "Portrait",
    description: "Color Pencil Painting",
    image:
      "https://drive.google.com/thumbnail?id=1YACTcfpVZl7ytM4ouBydLolxCkMRZyYY&sz=w900-h900",
    creationDate: "Jan 19, 2024",
  },
  {
    name: "Hyper-realistic Painting of Pomegranate",
    description: "Color Pencil Painting",
    image:
      "https://drive.google.com/thumbnail?id=1Y26VfZC2wr3R6EMFsI4Rxqrf1FPIhO_c&sz=w900-h900",
    creationDate: "Aug 23, 2023",
  },
  {
    name: "Hyper-realistic Painting of Glass",
    description: "Color Pencil Painting",
    image:
      "https://drive.google.com/thumbnail?id=1nZi0wxfL4zneMA4xso8X_CZmEl4u_agv&sz=w900-h900",
    creationDate: "Aug 19, 2023",
  },
  {
    name: "Lord Shiva",
    description: "Graphite Pencil Sketch",
    image:
      "https://drive.google.com/thumbnail?id=1XZ1D_2-g0wNrceksJOiCK4awnNGf9nNp&sz=w900-h900",
    creationDate: "July 08, 2021",
  },
  {
    name: "Chhatrapati Shivaji Maharaj",
    description: "Graphite Pencil Sketch",
    image:
      "https://drive.google.com/thumbnail?id=1XZ-hXUav6f26LpfBb7MIaDCPrxvnnagC&sz=w900-h900",
    creationDate: "Feb 16, 2021",
  },
  {
    name: "Lord Shri Ram",
    description: "Graphite Pencil Sketch",
    image:
      "https://drive.google.com/thumbnail?id=1XWAqku8oapHv4CSOl-5B3kCY7caJqZYW&sz=w900-h900",
    creationDate: "Mar 15, 2020",
    hidden: true,
  },
];

export default artCategories;

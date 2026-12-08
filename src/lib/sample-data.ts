export type Community = {
  id: string; name: string; platform: "Telegram" | "WhatsApp";
  category: string; language: string; description: string; membersLabel: string;
  initials: string; accent: string;
};

export const communities: Community[] = [
  {id:"c1",name:"Tech India Hub",platform:"Telegram",category:"Technology",language:"English",description:"Discuss AI, programming, gadgets and practical technology updates.",membersLabel:"Community listing",initials:"TI",accent:"violet"},
  {id:"c2",name:"IGNOU Study Circle",platform:"WhatsApp",category:"Education",language:"Hindi",description:"A peer-learning space for study discussions and exam preparation.",membersLabel:"Community listing",initials:"IS",accent:"cyan"},
  {id:"c3",name:"Creators of India",platform:"Telegram",category:"Business",language:"Hindi",description:"Ideas, creator tools, digital skills and independent projects.",membersLabel:"Community listing",initials:"CI",accent:"pink"},
  {id:"c4",name:"Gaming Adda",platform:"WhatsApp",category:"Gaming",language:"Hindi",description:"Connect with Indian players and discuss games and esports.",membersLabel:"Community listing",initials:"GA",accent:"orange"},
  {id:"c5",name:"Career Updates India",platform:"Telegram",category:"Jobs & Careers",language:"English",description:"Career conversations, skill-building and job-search resources.",membersLabel:"Community listing",initials:"CU",accent:"green"},
  {id:"c6",name:"Music Lounge",platform:"WhatsApp",category:"Music",language:"Hindi",description:"Discover music, discuss artists and share recommendations.",membersLabel:"Community listing",initials:"ML",accent:"blue"}
];

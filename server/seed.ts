import { storage } from "./storage";

/**
 * Seeds the database with initial data
 * Run this separately from the main app startup
 */
export async function seedDatabase() {
  const existingCourses = await storage.getCourses();
  
  if (existingCourses.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }
  
  console.log("🌱 Seeding database...");
  
  // === SPANISH COURSE ===
  const spanishCourse = await storage.createCourse({
    title: "Spanish",
    imageSrc: "/es.svg",
  });
  console.log(`  ✓ Created course: ${spanishCourse.title}`);

  // Unit 1: Basics
  const unit1 = await storage.createUnit({
    courseId: spanishCourse.id,
    title: "Unit 1",
    description: "Learn the basics of Spanish",
    order: 1,
  });

  // Lesson 1: Nouns
  const lesson1 = await storage.createLesson({
    unitId: unit1.id,
    title: "Nouns",
    order: 1,
  });

  // Challenge 1: Multiple choice
  const challenge1 = await storage.createChallenge({
    lessonId: lesson1.id,
    type: "SELECT",
    question: "Which one of these is 'the man'?",
    order: 1,
  });

  await storage.createChallengeOption({ 
    challengeId: challenge1.id, 
    text: "el hombre", 
    correct: true, 
    imageSrc: "/man.svg", 
    audioSrc: "/es_man.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge1.id, 
    text: "la mujer", 
    correct: false, 
    imageSrc: "/woman.svg", 
    audioSrc: "/es_woman.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge1.id, 
    text: "el niño", 
    correct: false, 
    imageSrc: "/boy.svg", 
    audioSrc: "/es_boy.mp3" 
  });

  // Challenge 2: Assist (word bank)
  const challenge2 = await storage.createChallenge({
    lessonId: lesson1.id,
    type: "ASSIST",
    question: "The man",
    order: 2,
  });
  
  await storage.createChallengeOption({ 
    challengeId: challenge2.id, 
    text: "el", 
    correct: true, 
    audioSrc: "/es_el.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge2.id, 
    text: "hombre", 
    correct: true, 
    audioSrc: "/es_hombre.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge2.id, 
    text: "la", 
    correct: false, 
    audioSrc: "/es_la.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge2.id, 
    text: "mujer", 
    correct: false, 
    audioSrc: "/es_mujer.mp3" 
  });

  // Challenge 3: Another select
  const challenge3 = await storage.createChallenge({
    lessonId: lesson1.id,
    type: "SELECT",
    question: "Which one of these is 'the woman'?",
    order: 3,
  });

  await storage.createChallengeOption({ 
    challengeId: challenge3.id, 
    text: "la mujer", 
    correct: true, 
    imageSrc: "/woman.svg", 
    audioSrc: "/es_woman.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge3.id, 
    text: "el hombre", 
    correct: false, 
    imageSrc: "/man.svg", 
    audioSrc: "/es_man.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge3.id, 
    text: "la niña", 
    correct: false, 
    imageSrc: "/girl.svg", 
    audioSrc: "/es_girl.mp3" 
  });

  // Lesson 2: Greetings
  const lesson2 = await storage.createLesson({
    unitId: unit1.id,
    title: "Greetings",
    order: 2,
  });

  const challenge4 = await storage.createChallenge({
    lessonId: lesson2.id,
    type: "SELECT",
    question: "Which one means 'Hello'?",
    order: 1,
  });

  await storage.createChallengeOption({ 
    challengeId: challenge4.id, 
    text: "Hola", 
    correct: true,
    audioSrc: "/es_hola.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge4.id, 
    text: "Adiós", 
    correct: false,
    audioSrc: "/es_adios.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge4.id, 
    text: "Gracias", 
    correct: false,
    audioSrc: "/es_gracias.mp3" 
  });

  const challenge5 = await storage.createChallenge({
    lessonId: lesson2.id,
    type: "ASSIST",
    question: "Good morning",
    order: 2,
  });

  await storage.createChallengeOption({ 
    challengeId: challenge5.id, 
    text: "Buenos", 
    correct: true,
    audioSrc: "/es_buenos.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge5.id, 
    text: "días", 
    correct: true,
    audioSrc: "/es_dias.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge5.id, 
    text: "noches", 
    correct: false,
    audioSrc: "/es_noches.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge5.id, 
    text: "tardes", 
    correct: false,
    audioSrc: "/es_tardes.mp3" 
  });

  // Lesson 3: Family
  const lesson3 = await storage.createLesson({
    unitId: unit1.id,
    title: "Family",
    order: 3,
  });

  const challenge6 = await storage.createChallenge({
    lessonId: lesson3.id,
    type: "SELECT",
    question: "Which one means 'mother'?",
    order: 1,
  });

  await storage.createChallengeOption({ 
    challengeId: challenge6.id, 
    text: "madre", 
    correct: true,
    imageSrc: "/mother.svg",
    audioSrc: "/es_madre.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge6.id, 
    text: "padre", 
    correct: false,
    imageSrc: "/father.svg",
    audioSrc: "/es_padre.mp3" 
  });
  await storage.createChallengeOption({ 
    challengeId: challenge6.id, 
    text: "hermano", 
    correct: false,
    imageSrc: "/brother.svg",
    audioSrc: "/es_hermano.mp3" 
  });

  console.log("✅ Database seeded successfully!");
  console.log(`   - 1 course`);
  console.log(`   - 1 unit`);
  console.log(`   - 3 lessons`);
  console.log(`   - 6 challenges`);
}

// Allow running as standalone script
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}

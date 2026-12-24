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

  console.log("✅ Spanish basics seeded!");

  // === UNIT 2: Food & Drink ===
  const unit2 = await storage.createUnit({
    courseId: spanishCourse.id,
    title: "Unit 2",
    description: "Food and drink vocabulary",
    order: 2,
  });

  // Lesson: Food
  const foodLesson = await storage.createLesson({
    unitId: unit2.id,
    title: "Food",
    order: 1,
  });

  const foodChallenge1 = await storage.createChallenge({
    lessonId: foodLesson.id,
    type: "SELECT",
    question: "Which one is 'bread'?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: foodChallenge1.id, text: "el pan", correct: true });
  await storage.createChallengeOption({ challengeId: foodChallenge1.id, text: "el agua", correct: false });
  await storage.createChallengeOption({ challengeId: foodChallenge1.id, text: "la leche", correct: false });

  const foodChallenge2 = await storage.createChallenge({
    lessonId: foodLesson.id,
    type: "SELECT",
    question: "What is 'manzana' in English?",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: foodChallenge2.id, text: "Apple", correct: true });
  await storage.createChallengeOption({ challengeId: foodChallenge2.id, text: "Orange", correct: false });
  await storage.createChallengeOption({ challengeId: foodChallenge2.id, text: "Banana", correct: false });

  const foodChallenge3 = await storage.createChallenge({
    lessonId: foodLesson.id,
    type: "ASSIST",
    question: "I eat bread",
    order: 3,
  });

  await storage.createChallengeOption({ challengeId: foodChallenge3.id, text: "Yo", correct: true });
  await storage.createChallengeOption({ challengeId: foodChallenge3.id, text: "como", correct: true });
  await storage.createChallengeOption({ challengeId: foodChallenge3.id, text: "pan", correct: true });
  await storage.createChallengeOption({ challengeId: foodChallenge3.id, text: "bebo", correct: false });

  // Lesson: Drinks
  const drinksLesson = await storage.createLesson({
    unitId: unit2.id,
    title: "Drinks",
    order: 2,
  });

  const drinksChallenge1 = await storage.createChallenge({
    lessonId: drinksLesson.id,
    type: "SELECT",
    question: "Which one is 'water'?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: drinksChallenge1.id, text: "el agua", correct: true });
  await storage.createChallengeOption({ challengeId: drinksChallenge1.id, text: "el café", correct: false });
  await storage.createChallengeOption({ challengeId: drinksChallenge1.id, text: "el vino", correct: false });

  const drinksChallenge2 = await storage.createChallenge({
    lessonId: drinksLesson.id,
    type: "ASSIST",
    question: "I drink coffee",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: drinksChallenge2.id, text: "Yo", correct: true });
  await storage.createChallengeOption({ challengeId: drinksChallenge2.id, text: "bebo", correct: true });
  await storage.createChallengeOption({ challengeId: drinksChallenge2.id, text: "café", correct: true });
  await storage.createChallengeOption({ challengeId: drinksChallenge2.id, text: "como", correct: false });

  console.log("✅ Spanish Food & Drink unit seeded!");

  // === FRENCH COURSE ===
  const frenchCourse = await storage.createCourse({
    title: "French",
    imageSrc: "/fr.svg",
  });
  console.log(`  ✓ Created course: ${frenchCourse.title}`);

  const frUnit1 = await storage.createUnit({
    courseId: frenchCourse.id,
    title: "Unit 1",
    description: "Learn the basics of French",
    order: 1,
  });

  // French Lesson 1: Greetings
  const frLesson1 = await storage.createLesson({
    unitId: frUnit1.id,
    title: "Greetings",
    order: 1,
  });

  const frChallenge1 = await storage.createChallenge({
    lessonId: frLesson1.id,
    type: "SELECT",
    question: "Which one means 'Hello'?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: frChallenge1.id, text: "Bonjour", correct: true });
  await storage.createChallengeOption({ challengeId: frChallenge1.id, text: "Au revoir", correct: false });
  await storage.createChallengeOption({ challengeId: frChallenge1.id, text: "Merci", correct: false });

  const frChallenge2 = await storage.createChallenge({
    lessonId: frLesson1.id,
    type: "SELECT",
    question: "What does 'Merci' mean?",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: frChallenge2.id, text: "Thank you", correct: true });
  await storage.createChallengeOption({ challengeId: frChallenge2.id, text: "Hello", correct: false });
  await storage.createChallengeOption({ challengeId: frChallenge2.id, text: "Goodbye", correct: false });

  const frChallenge3 = await storage.createChallenge({
    lessonId: frLesson1.id,
    type: "ASSIST",
    question: "Good evening",
    order: 3,
  });

  await storage.createChallengeOption({ challengeId: frChallenge3.id, text: "Bonsoir", correct: true });
  await storage.createChallengeOption({ challengeId: frChallenge3.id, text: "Bonjour", correct: false });
  await storage.createChallengeOption({ challengeId: frChallenge3.id, text: "Salut", correct: false });

  // French Lesson 2: Basics
  const frLesson2 = await storage.createLesson({
    unitId: frUnit1.id,
    title: "Basics",
    order: 2,
  });

  const frChallenge4 = await storage.createChallenge({
    lessonId: frLesson2.id,
    type: "SELECT",
    question: "Which one is 'the man'?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: frChallenge4.id, text: "l'homme", correct: true });
  await storage.createChallengeOption({ challengeId: frChallenge4.id, text: "la femme", correct: false });
  await storage.createChallengeOption({ challengeId: frChallenge4.id, text: "le garçon", correct: false });

  const frChallenge5 = await storage.createChallenge({
    lessonId: frLesson2.id,
    type: "SELECT",
    question: "Which one is 'the woman'?",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: frChallenge5.id, text: "la femme", correct: true });
  await storage.createChallengeOption({ challengeId: frChallenge5.id, text: "l'homme", correct: false });
  await storage.createChallengeOption({ challengeId: frChallenge5.id, text: "la fille", correct: false });

  console.log("✅ French course seeded!");

  // === JAPANESE COURSE ===
  const japaneseCourse = await storage.createCourse({
    title: "Japanese",
    imageSrc: "/jp.svg",
  });
  console.log(`  ✓ Created course: ${japaneseCourse.title}`);

  const jpUnit1 = await storage.createUnit({
    courseId: japaneseCourse.id,
    title: "Unit 1",
    description: "Learn Hiragana basics",
    order: 1,
  });

  const jpLesson1 = await storage.createLesson({
    unitId: jpUnit1.id,
    title: "Hiragana A-O",
    order: 1,
  });

  const jpChallenge1 = await storage.createChallenge({
    lessonId: jpLesson1.id,
    type: "SELECT",
    question: "Which character represents 'A'?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: jpChallenge1.id, text: "あ", correct: true });
  await storage.createChallengeOption({ challengeId: jpChallenge1.id, text: "い", correct: false });
  await storage.createChallengeOption({ challengeId: jpChallenge1.id, text: "う", correct: false });

  const jpChallenge2 = await storage.createChallenge({
    lessonId: jpLesson1.id,
    type: "SELECT",
    question: "Which character represents 'I'?",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: jpChallenge2.id, text: "い", correct: true });
  await storage.createChallengeOption({ challengeId: jpChallenge2.id, text: "あ", correct: false });
  await storage.createChallengeOption({ challengeId: jpChallenge2.id, text: "え", correct: false });

  const jpChallenge3 = await storage.createChallenge({
    lessonId: jpLesson1.id,
    type: "SELECT",
    question: "What sound does 'お' make?",
    order: 3,
  });

  await storage.createChallengeOption({ challengeId: jpChallenge3.id, text: "O", correct: true });
  await storage.createChallengeOption({ challengeId: jpChallenge3.id, text: "A", correct: false });
  await storage.createChallengeOption({ challengeId: jpChallenge3.id, text: "U", correct: false });

  // Japanese Greetings
  const jpLesson2 = await storage.createLesson({
    unitId: jpUnit1.id,
    title: "Greetings",
    order: 2,
  });

  const jpChallenge4 = await storage.createChallenge({
    lessonId: jpLesson2.id,
    type: "SELECT",
    question: "Which means 'Hello' (casual)?",
    order: 1,
  });

  await storage.createChallengeOption({ challengeId: jpChallenge4.id, text: "こんにちは", correct: true });
  await storage.createChallengeOption({ challengeId: jpChallenge4.id, text: "さようなら", correct: false });
  await storage.createChallengeOption({ challengeId: jpChallenge4.id, text: "ありがとう", correct: false });

  const jpChallenge5 = await storage.createChallenge({
    lessonId: jpLesson2.id,
    type: "SELECT",
    question: "Which means 'Thank you'?",
    order: 2,
  });

  await storage.createChallengeOption({ challengeId: jpChallenge5.id, text: "ありがとう", correct: true });
  await storage.createChallengeOption({ challengeId: jpChallenge5.id, text: "すみません", correct: false });
  await storage.createChallengeOption({ challengeId: jpChallenge5.id, text: "おはよう", correct: false });

  console.log("✅ Japanese course seeded!");

  // Final summary
  console.log("\n✅ Database seeded successfully!");
  console.log(`   - 3 courses (Spanish, French, Japanese)`);
  console.log(`   - 5 units total`);
  console.log(`   - 10 lessons total`);
  console.log(`   - 20+ challenges total`);
}

// Allow running as standalone script (ESM-safe)
if (import.meta.url === new URL(process.argv[1], "file:").href) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}

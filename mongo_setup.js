const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017/student_db";

async function runMongoDBSetup() {
  const client = new MongoClient(uri);

  try {
    // 1. Асинхронне підключення до сервера
    await client.connect();
    console.log("1. Успішне підключення до MongoDB Server.");

    // 2. Вибір або створення бази даних
    const db = client.db("student_db");
    console.log(`2. База даних '${db.databaseName}' обрана.`);

    // 3. Основні операції створення колекцій та вставки
    await createAndInsertData(db);

    // 4. Виконання завдань для самостійної роботи (Read, Update, Delete)
    await runSelfStudyTasks(db);
  } catch (error) {
    console.error("X Виникла помилка підключення/операції:", error.message);
  } finally {
    // 5. Закриття з'єднання
    await client.close();
    console.log("--- З'єднання закрито. Роботу завершено. ---");
  }
}

async function createAndInsertData(db) {
  console.log("... Перехід до створення колекцій та вставки даних.");
  const collectionName = "groups";

  try {
    await db.createCollection(collectionName);
    console.log(`3. Колекція '${collectionName}' успішно створена.`);
  } catch (e) {
    if (e.code === 48) {
      console.log(`3. Колекція '${collectionName}' вже існує.`);
    } else {
      throw e;
    }
  }

  await insertInitialData(db);
}

async function insertInitialData(db) {
  const groupsCollection = db.collection("groups");
  const document = {
    name: "WEB-21",
    curator: "Mr. Smith",
    students_count: 28
  };

  const result = await groupsCollection.insertOne(document);
  console.log(`4. Документ вставлено. ID: ${result.insertedId}`);

  await insertMultipleData(db);
}

async function insertMultipleData(db) {
  const studentsCollection = db.collection("students");
  const documents = [
    { name: "Олена", specialty: "Frontend", group: "WEB-21" },
    { name: "Микола", specialty: "Backend", group: "WEB-21" },
    { name: "Ірина", specialty: "QA", group: "QA-22" }
  ];

  const result = await studentsCollection.insertMany(documents);
  console.log(`5. Вставлено ${result.insertedCount} нових студентів.`);
}

// ================= ЗАВДАННЯ ДЛЯ САМОСТІЙНОЇ РОБОТИ =================

// Завдання 1.1: Витяг усіх документів
async function findAllStudents(db) {
  const allStudents = await db.collection("students").find({}).toArray();
  console.log("Усі студенти:", allStudents);
}

// Завдання 1.2: Вибіркове читання (Frontend)
async function findFrontendStudents(db) {
  const frontendStudents = await db.collection("students").find({ specialty: "Frontend" }).toArray();
  console.log("Студенти спеціальності Frontend:", frontendStudents);
}

// Завдання 2.1: Оновлення одного документа (куратор групи WEB-21)
async function updateSingleGroup(db) {
  const res = await db.collection("groups").updateOne(
    { name: "WEB-21" },
    { $set: { curator: "Dr. Black" } }
  );
  console.log(`Оновлено груп (modifiedCount): ${res.modifiedCount}`);
}

// Завдання 2.2: Пакетне оновлення (вік усіх студентів = 20)
async function updateStudentsAge(db) {
  const res = await db.collection("students").updateMany(
    {},
    { $set: { age: 20 } }
  );
  console.log(`Оновлено вік для студентів (modifiedCount): ${res.modifiedCount}`);
}

// Завдання 3.1: Видалення одного документа (студентка Ірина)
async function deleteOneStudent(db) {
  const res = await db.collection("students").deleteOne({ name: "Ірина" });
  console.log(`Видалено студентів (deletedCount): ${res.deletedCount}`);
}

// Завдання 3.2: Видалення колекції courses
async function dropCoursesCollection(db) {
  try {
    await db.createCollection("courses");
    const dropped = await db.collection("courses").drop();
    console.log(`Колекцію 'courses' видалено: ${dropped}`);
  } catch (err) {
    console.log("Колекція 'courses' не існує або вже видалена.");
  }
}

async function runSelfStudyTasks(db) {
  console.log("\n--- Виконання завдань самостійної роботи ---");
  await findAllStudents(db);
  await findFrontendStudents(db);
  await updateSingleGroup(db);
  await updateStudentsAge(db);
  await deleteOneStudent(db);
  await dropCoursesCollection(db);
}

runMongoDBSetup();
import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('him_database.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future<void> _createDB(Database db, int version) async {
    // 1. Table Journal for tracking day-to-day work, sport & distraction logs
    await db.execute('''
      CREATE TABLE journal (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        action TEXT NOT NULL,
        duration REAL NOT NULL
      )
    ''');

    // 2. Table Quests containing customizable milestones per skill branch
    await db.execute('''
      CREATE TABLE quests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0
      )
    ''');

    // Pre-populate core default quests requested in Sprint 1
    await _insertDefaultQuests(db);
  }

  Future<void> _insertDefaultQuests(Database db) async {
    final List<Map<String, dynamic>> defaultQuests = [
      // Argent
      {'category': 'Argent', 'title': "Déployer l'application en prod", 'is_completed': 0},
      {'category': 'Argent', 'title': 'Contacter des influenceurs/marques', 'is_completed': 0},
      
      // Discipline
      {'category': 'Discipline', 'title': 'Remplacer une session PS5 par 90 min de Deep Work', 'is_completed': 0},
      {'category': 'Discipline', 'title': 'Rédiger le planning sur tableau blanc', 'is_completed': 0},
      
      // Physique
      {'category': 'Physique', 'title': 'Étape intermédiaire Human Flag', 'is_completed': 0},
      {'category': 'Physique', 'title': 'Session sans charge sur les lombaires', 'is_completed': 0},
      
      // Beauté
      {'category': 'Beauté', 'title': 'Sélectionner les pièces clés du style', 'is_completed': 0},
      
      // Charisme & Élégance
      {'category': 'Charisme & Élégance', 'title': 'Maîtriser un morceau à la guitare', 'is_completed': 0},
      
      // Aisance Sociale
      {'category': 'Aisance Sociale', 'title': 'Lister 5 entrepreneurs basés à Nantes', 'is_completed': 0},
    ];

    for (var quest in defaultQuests) {
      await db.insert('quests', quest);
    }
  }

  // Journal CRUD operations
  Future<int> insertJournalEntry(String action, double duration, String dateStr) async {
    final db = await instance.database;
    return await db.insert('journal', {
      'date': dateStr,
      'action': action,
      'duration': duration,
    });
  }

  Future<List<Map<String, dynamic>>> getJournalEntriesForDate(String dateStr) async {
    final db = await instance.database;
    return await db.query(
      'journal',
      where: 'date = ?',
      whereArgs: [dateStr],
      orderBy: 'id DESC',
    );
  }

  Future<int> deleteJournalEntry(int id) async {
    final db = await instance.database;
    return await db.delete(
      'journal',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // Quests CRUD operations
  Future<List<Map<String, dynamic>>> getAllQuests() async {
    final db = await instance.database;
    return await db.query('quests');
  }

  Future<int> updateQuestStatus(int questId, bool isCompleted) async {
    final db = await instance.database;
    return await db.update(
      'quests',
      {'is_completed': isCompleted ? 1 : 0},
      where: 'id = ?',
      whereArgs: [questId],
    );
  }

  Future<int> insertCustomQuest(String category, String title) async {
    final db = await instance.database;
    return await db.insert('quests', {
      'category': category,
      'title': title,
      'is_completed': 0,
    });
  }

  Future<int> deleteQuest(int questId) async {
    final db = await instance.database;
    return await db.delete(
      'quests',
      where: 'id = ?',
      whereArgs: [questId],
    );
  }

  Future<void> closeDB() async {
    final db = await instance.database;
    db.close();
  }

  // --- SPRINT 2: LOGIQUE DE CALCUL DYNAMIQUE DU SCORE ---
  
  // Calcule le score d'une journée donnée basé sur les actions de la table 'journal'
  // et les pénalités des habitudes obligatoires quotidiennes.
  Future<double> calculateDailyScore(String dateStr) async {
    final entries = await getJournalEntriesForDate(dateStr);
    double score = 0.0;
    
    bool hasEtirement = false;
    bool hasSubliminaux = false;
    
    for (var entry in entries) {
      final String actionText = (entry['action'] as String).toLowerCase();
      final double duration = (entry['duration'] as num).toDouble();
      double multiplier = 0.0;
      
      // Règle de calcul basé sur les mots-clés
      if (actionText.contains('travail') || actionText.contains('code')) {
        multiplier = 2.0;
      } else if (actionText.contains('salle') || actionText.contains('sport') || actionText.contains('flag')) {
        multiplier = 1.0;
      } else if (actionText.contains('jeux') || actionText.contains('ps5') || actionText.contains('procrastination')) {
        multiplier = -1.0;
      }
      
      score += duration * multiplier;
      
      // Vérification des habitudes obligatoires
      if (actionText.contains('étirement') || actionText.contains('etirement')) {
        hasEtirement = true;
      }
      if (actionText.contains('subliminaux')) {
        hasSubliminaux = true;
      }
    }
    
    // Règle des Malus : Habitues obligatoires absentes du journal quotidien
    if (!hasEtirement) {
      score -= 3.0;
    }
    if (!hasSubliminaux) {
      score -= 3.0;
    }
    
    return score;
  }

  // --- SPRINT 3: MOYENNE DES 7 DERNIERS JOURS ---
  
  // Calcule la moyenne des scores des 7 derniers jours par rapport à aujourd'hui
  Future<double> getAverageSevenDaysScore() async {
    final now = DateTime.now();
    double totalScore = 0.0;
    
    for (int i = 0; i < 7; i++) {
      final date = now.subtract(Duration(days: i));
      final dateStr = "${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}";
      final dayScore = await calculateDailyScore(dateStr);
      totalScore += dayScore;
    }
    
    return totalScore / 7.0;
  }
}

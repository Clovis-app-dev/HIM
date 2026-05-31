/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Terminal, BookmarkCheck, Sparkles, Layers, FileCode, Copy, CheckCircle2, Clipboard
} from 'lucide-react';
import { AppState } from '../types';

interface SprintCompanionProps {
  state: AppState;
  overallCompletion: number;
  triggerSimulate100: () => void;
  triggerResetDB: () => void;
}

export const SprintCompanion: React.FC<SprintCompanionProps> = ({ 
  state, 
  overallCompletion, 
  triggerSimulate100, 
  triggerResetDB 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'roadmap' | 'db_dart' | 'journal_screen' | 'balance_screen' | 'main_screen' | 'skills_screen'>('roadmap');
  const [copied, setCopied] = useState(false);

  const databaseHelperCode = `import 'package:sqflite/sqflite.dart';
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
      {'category': 'Argent', 'title': "Déployer l'application en prod", 'is_completed': 0},
      {'category': 'Argent', 'title': 'Contacter des influenceurs/marques', 'is_completed': 0},
      {'category': 'Discipline', 'title': 'Remplacer une session PS5 par 90 min de Deep Work', 'is_completed': 0},
      {'category': 'Discipline', 'title': 'Rédiger le planning sur tableau blanc', 'is_completed': 0},
      {'category': 'Physique', 'title': 'Étape intermédiaire Human Flag', 'is_completed': 0},
      {'category': 'Physique', 'title': 'Session sans charge sur les lombaires', 'is_completed': 0},
      {'category': 'Beauté', 'title': 'Sélectionner les pièces clés du style', 'is_completed': 0},
      {'category': 'Charisme & Élégance', 'title': 'Maîtriser un morceau à la guitare', 'is_completed': 0},
      {'category': 'Aisance Sociale', 'title': 'Lister 5 entrepreneurs basés à Nantes', 'is_completed': 0},
    ];

    for (var quest in defaultQuests) {
      await db.insert('quests', quest);
    }
  }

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

  // --- SPRINT 2: LOGIQUE DE CALCUL DYNAMIQUE DU SCORE ---
  Future<double> calculateDailyScore(String dateStr) async {
    final entries = await getJournalEntriesForDate(dateStr);
    double score = 0.0;
    
    bool hasEtirement = false;
    bool hasSubliminaux = false;
    
    for (var entry in entries) {
      final String actionText = (entry['action'] as String).toLowerCase();
      final double duration = (entry['duration'] as num).toDouble();
      double multiplier = 0.0;
      
      if (actionText.contains('travail') || actionText.contains('code')) {
        multiplier = 2.0;
      } else if (actionText.contains('salle') || actionText.contains('sport') || actionText.contains('flag')) {
        multiplier = 1.0;
      } else if (actionText.contains('jeux') || actionText.contains('ps5') || actionText.contains('procrastination')) {
        multiplier = -1.0;
      }
      
      score += duration * multiplier;
      
      if (actionText.contains('étirement') || actionText.contains('etirement')) {
        hasEtirement = true;
      }
      if (actionText.contains('subliminaux')) {
        hasSubliminaux = true;
      }
    }
    
    if (!hasEtirement) {
      score -= 3.0;
    }
    if (!hasSubliminaux) {
      score -= 3.0;
    }
    
    return score;
  }

  // --- SPRINT 3: MOYENNE DES 7 DERNIERS JOURS ---
  Future<double> getAverageSevenDaysScore() async {
    final now = DateTime.now();
    double totalScore = 0.0;
    
    for (int i = 0; i < 7; i++) {
      final date = now.subtract(Duration(days: i));
      final dateStr = "\${date.year}-\${date.month.toString().padLeft(2, '0')}-\${date.day.toString().padLeft(2, '0')}";
      final dayScore = await calculateDailyScore(dateStr);
      totalScore += dayScore;
    }
    
    return totalScore / 7.0;
  }
}`;

  const journalScreenCode = `import 'package:flutter/material';
import 'database_helper.dart';

class JournalScreen extends StatefulWidget {
  const JournalScreen({Key? key}) : super(key: key);

  @override
  _JournalScreenState createState() => _JournalScreenState();
}

class _JournalScreenState extends State<JournalScreen> {
  final TextEditingController _actionController = TextEditingController();
  double _durationValue = 1.5;
  List<Map<String, dynamic>> _todayEntries = [];
  double _todayScore = 0.0;
  bool _isLoading = true;

  String get _todayDateString {
    final now = DateTime.now();
    return "\${now.year}-\${now.month.toString().padLeft(2, '0')}-\${now.day.toString().padLeft(2, '0')}";
  }

  @override
  void initState() {
    super.initState();
    _refreshEntries();
  }

  @override
  void dispose() {
    _actionController.dispose();
    super.dispose();
  }

  Future<void> _refreshEntries() async {
    setState(() => _isLoading = true);
    final data = await DatabaseHelper.instance.getJournalEntriesForDate(_todayDateString);
    final score = await DatabaseHelper.instance.calculateDailyScore(_todayDateString);
    setState(() {
      _todayEntries = data;
      _todayScore = score;
      _isLoading = false;
    });
  }

  Future<void> _addJournalEntry() async {
    final actionText = _actionController.text.trim();
    if (actionText.isEmpty) return;

    await DatabaseHelper.instance.insertJournalEntry(actionText, _durationValue, _todayDateString);
    _actionController.clear();
    setState(() => _durationValue = 1.5);
    _refreshEntries();
  }

  Future<void> _deleteEntry(int id) async {
    await DatabaseHelper.instance.deleteJournalEntry(id);
    _refreshEntries();
  }

  double _calculateEntryPoints(String action, double duration) {
    final text = action.toLowerCase();
    double multiplier = 0.0;
    if (text.contains('travail') || text.contains('code')) {
      multiplier = 2.0;
    } else if (text.contains('salle') || text.contains('sport') || text.contains('flag')) {
      multiplier = 1.0;
    } else if (text.contains('jeux') || text.contains('ps5') || text.contains('procrastination')) {
      multiplier = -1.0;
    }
    return duration * multiplier;
  }

  @override
  Widget build(BuildContext context) {
    // See the database synchronizer panel for details.
    return Scaffold(
      backgroundColor: const Color(0xFF080808),
      appBar: AppBar(
        title: Text('HIM • SCORE DU JOUR: \${_todayScore.toStringAsFixed(1)} PTS'),
        backgroundColor: Colors.black,
      ),
      body: const Center(child: Text("Fichier complet créé dans /android/journal_screen.dart"))
    );
  }
}`;

  const balanceScreenCode = `import 'package:flutter/material';
import 'database_helper.dart';

class BalanceScreen extends StatefulWidget {
  const BalanceScreen({Key? key}) : super(key: key);

  @override
  _BalanceScreenState createState() => _BalanceScreenState();
}

class _BalanceScreenState extends State<BalanceScreen> {
  double _averageScore = 0.0;
  List<Map<String, dynamic>> _weeklyDetails = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadBalanceData();
  }

  Future<void> _loadBalanceData() async {
    setState(() => _isLoading = true);
    final avg = await DatabaseHelper.instance.getAverageSevenDaysScore();
    final List<Map<String, dynamic>> details = [];
    final now = DateTime.now();
    for (int i = 0; i < 7; i++) {
      final date = now.subtract(Duration(days: i));
      final dateStr = "\${date.year}-\${date.month.toString().padLeft(2, '0')}-\${date.day.toString().padLeft(2, '0')}";
      final score = await DatabaseHelper.instance.calculateDailyScore(dateStr);
      final List<String> weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      details.add({
        'dateStr': dateStr,
        'label': i == 0 ? 'Auj.' : weekdays[date.weekday - 1],
        'score': score,
      });
    }
    setState(() {
      _averageScore = avg;
      _weeklyDetails = details;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    const double maxPositive = 20.0;
    const double maxNegative = -10.0;
    double pointerOffset = 0.0;
    if (_averageScore > 0) {
      pointerOffset = (_averageScore / maxPositive).clamp(0.0, 1.0);
    } else if (_averageScore < 0) {
      pointerOffset = (_averageScore / maxNegative.abs()).clamp(-1.0, 0.0);
    }
    return Scaffold(
      backgroundColor: const Color(0xFF080808),
      body: Center(child: Text("Moyenne : \${_averageScore.toStringAsFixed(1)} pts"))
    );
  }
}`;

  const mainScreenCode = `import 'package:flutter/material';
import 'balance_screen.dart';
import 'journal_screen.dart';
import 'skills_screen.dart';

class MainNavigationScreen extends StatefulWidget {
  const MainNavigationScreen({Key? key}) : super(key: key);

  @override
  _MainNavigationScreenState createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends State<MainNavigationScreen> {
  int _currentIndex = 0;
  
  final List<Widget> _screens = [
    const BalanceScreen(),
    const JournalScreen(),
    const SkillsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_currentIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.compare_arrows), label: 'BALANCE'),
          BottomNavigationBarItem(icon: Icon(Icons.edit_calendar), label: 'JOURNAL'),
          BottomNavigationBarItem(icon: Icon(Icons.bubble_chart), label: 'ARBRE'),
        ],
      ),
    );
  }
}`;

  const skillsScreenCode = `import 'package:flutter/material';
import 'database_helper.dart';

class SkillsScreen extends StatefulWidget {
  const SkillsScreen({Key? key}) : super(key: key);

  @override
  _SkillsScreenState createState() => _SkillsScreenState();
}

class _SkillsScreenState extends State<SkillsScreen> {
  List<Map<String, dynamic>> _allQuests = [];
  bool _isLoading = true;
  String? _selectedCategory;

  @override
  void initState() {
    super.initState();
    _loadQuests();
  }

  Future<void> _loadQuests() async {
    final data = await DatabaseHelper.instance.getAllQuests();
    setState(() {
      _allQuests = data;
      _isLoading = false;
    });
  }

  // Règle de progression: augmente de +1 toutes les 3 quêtes d'une catégorie
  int _calculateRank(int completedCount) => 1 + (completedCount ~/ 3);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF080808),
      body: Center(child: Text("Fichier complet créé dans /android/skills_screen.dart"))
    );
  }
}`;

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-80 h-[100vh] hidden lg:flex flex-col bg-zinc-950 border-r border-neutral-900 overflow-y-auto shrink-0 select-none p-5 text-neutral-400 gap-4 font-sans" id="sprint-companion-root">
      
      {/* Companion Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-neutral-900" id="companion-header-block">
        <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg">
          <Terminal size={18} />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white font-display uppercase tracking-wide">HIM Companion</h1>
          <span className="text-[10px] font-mono text-zinc-500">CONTRÔLEUR DE SPRINTS V1</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col gap-1.5 bg-neutral-900/50 border border-neutral-900 p-1.5 rounded-lg shrink-0" id="companion-tabs-nav">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('roadmap')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'roadmap' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Checklist
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('db_dart')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'db_dart' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            DB Help
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('main_screen')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'main_screen' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Nav Shell
          </button>
        </div>
        <div className="flex gap-1 border-t border-zinc-900/60 pt-1.5">
          <button
            type="button"
            onClick={() => setActiveSubTab('journal_screen')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'journal_screen' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Journal UI
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('balance_screen')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'balance_screen' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Balance UI
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('skills_screen')}
            className={`flex-grow py-1.5 rounded text-[8px] font-mono font-bold transition-all cursor-pointer text-center ${
              activeSubTab === 'skills_screen' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Arbre UI
          </button>
        </div>
      </div>

      {activeSubTab === 'roadmap' ? (
        <>
          {/* Architectural Summary */}
          <div className="bg-neutral-900/30 border border-neutral-900/60 p-3 rounded-xl flex flex-col gap-2" id="companion-intro">
            <div className="flex items-center gap-1.5 text-xs font-bold font-mono text-zinc-200">
              <Layers size={13} className="text-amber-500" /> SPRINT 4 : L'ARBRE DE COMPÉTENCES
            </div>
            <p className="text-[11px] leading-relaxed text-zinc-400">
              Bienvenue dans le **Sprint 4**, Clovis. Nous avons configuré l'onglet **Arbre** (L'Arbre de Compétences) avec ses 6 branches de discipline (Argent, Discipline, Physique, Beauté, Charisme, Aisance), son calcul de progression dynamique, son pont d'alignement de Paliers de Maîtrise et son panneau d'administration SQL intégré.
            </p>
          </div>

          {/* ROADMAP / CHRONOLOGY DE L'APPLICATION */}
          <div className="flex flex-col gap-2" id="steps-checklist-companion">
            <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-500 font-bold">LIVRABLES DU SPRINT 4 :</span>

            <div className="flex flex-col gap-2" id="companion-steps-group">
              {/* Step 1 */}
              <div className="flex items-start gap-2 p-2 bg-neutral-900/20 border border-neutral-900 rounded-xl" id="comp-step-1">
                <div className="p-1 rounded bg-amber-950/20 text-amber-400 mt-0.5"><BookmarkCheck size={11} /></div>
                <div>
                  <h4 className="text-[10.5px] font-bold text-zinc-300">Les 6 Branches de Discipline</h4>
                  <p className="text-[9px] text-zinc-500 mt-0.5 leading-snug">Visualisation bento des 6 secteurs clés avec barres de progression.</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-2 p-2 bg-neutral-900/20 border border-neutral-900 rounded-xl" id="comp-step-2">
                <div className="p-1 rounded bg-amber-950/20 text-amber-400 mt-0.5"><BookmarkCheck size={11} /></div>
                <div>
                  <h4 className="text-[10.5px] font-bold text-zinc-300">Niveaux de Rangs Évolutifs (+1 / 3q)</h4>
                  <p className="text-[9px] text-zinc-500 mt-0.5 leading-snug">Le rang évolue à la volée dès qu'un multiple de 3 objectifs est coché.</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-2 p-2 bg-neutral-900/20 border border-neutral-900 rounded-xl" id="comp-step-3">
                <div className="p-1 rounded bg-amber-950/20 text-amber-400 mt-0.5"><BookmarkCheck size={11} /></div>
                <div>
                  <h4 className="text-[10.5px] font-bold text-zinc-300">Milestones "Paliers" verrouillables</h4>
                  <p className="text-[9px] text-zinc-500 mt-0.5 leading-snug">Serrure en état live (Palier 1 à 4) qui s'allume avec le rang.</p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-2 p-2 bg-neutral-900/20 border border-neutral-900 rounded-xl" id="comp-step-4">
                <div className="p-1 rounded bg-amber-950/20 text-amber-400 mt-0.5"><BookmarkCheck size={11} /></div>
                <div>
                  <h4 className="text-[10.5px] font-bold text-zinc-300">Admin SQL direct des Quêtes</h4>
                  <p className="text-[9px] text-zinc-500 mt-0.5 leading-snug">Ajout interactif d'objectifs personnalisés et retrait à la volée.</p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : activeSubTab === 'db_dart' ? (
        <div className="flex-grow flex flex-col min-h-0 bg-neutral-950 rounded-xl border border-neutral-900 overflow-hidden" id="dart-db-viewer">
          <div className="px-3 py-2 border-b border-neutral-900 flex justify-between items-center bg-[#0c0c0c] shrink-0">
            <span className="text-[9px] font-mono font-bold text-zinc-500">/lib/database_helper.dart</span>
            <button
              type="button"
              onClick={() => handleCopy(databaseHelperCode)}
              className="p-1.5 rounded hover:bg-neutral-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Copier le code"
            >
              {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Clipboard size={12} />}
            </button>
          </div>
          <div className="flex-grow p-3 font-mono text-[9px] text-zinc-400 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-zinc-900">
            {databaseHelperCode}
          </div>
        </div>
      ) : activeSubTab === 'journal_screen' ? (
        <div className="flex-grow flex flex-col min-h-0 bg-neutral-950 rounded-xl border border-neutral-900 overflow-hidden" id="dart-journal-viewer">
          <div className="px-3 py-2 border-b border-neutral-900 flex justify-between items-center bg-[#0c0c0c] shrink-0">
            <span className="text-[9px] font-mono font-bold text-zinc-500">/lib/journal_screen.dart</span>
            <button
              type="button"
              onClick={() => handleCopy(journalScreenCode)}
              className="p-1.5 rounded hover:bg-neutral-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Copier le code"
            >
              {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Clipboard size={12} />}
            </button>
          </div>
          <div className="flex-grow p-3 font-mono text-[9px] text-zinc-400 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-zinc-900">
            {journalScreenCode}
          </div>
        </div>
      ) : activeSubTab === 'balance_screen' ? (
        <div className="flex-grow flex flex-col min-h-0 bg-neutral-950 rounded-xl border border-neutral-900 overflow-hidden" id="dart-balance-viewer">
          <div className="px-3 py-2 border-b border-neutral-900 flex justify-between items-center bg-[#0c0c0c] shrink-0">
            <span className="text-[9px] font-mono font-bold text-zinc-500">/lib/balance_screen.dart</span>
            <button
              type="button"
              onClick={() => handleCopy(balanceScreenCode)}
              className="p-1.5 rounded hover:bg-neutral-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Copier le code"
            >
              {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Clipboard size={12} />}
            </button>
          </div>
          <div className="flex-grow p-3 font-mono text-[9px] text-zinc-400 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-zinc-900">
            {balanceScreenCode}
          </div>
        </div>
      ) : activeSubTab === 'skills_screen' ? (
        <div className="flex-grow flex flex-col min-h-0 bg-neutral-950 rounded-xl border border-neutral-900 overflow-hidden" id="dart-skills-viewer">
          <div className="px-3 py-2 border-b border-neutral-900 flex justify-between items-center bg-[#0c0c0c] shrink-0">
            <span className="text-[9px] font-mono font-bold text-zinc-500">/lib/skills_screen.dart</span>
            <button
              type="button"
              onClick={() => handleCopy(skillsScreenCode)}
              className="p-1.5 rounded hover:bg-neutral-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Copier le code"
            >
              {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Clipboard size={12} />}
            </button>
          </div>
          <div className="flex-grow p-3 font-mono text-[9px] text-zinc-400 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-zinc-900">
            {skillsScreenCode}
          </div>
        </div>
      ) : (
        <div className="flex-grow flex flex-col min-h-0 bg-neutral-950 rounded-xl border border-neutral-900 overflow-hidden" id="dart-main-viewer">
          <div className="px-3 py-2 border-b border-neutral-900 flex justify-between items-center bg-[#0c0c0c] shrink-0">
            <span className="text-[9px] font-mono font-bold text-zinc-500">/lib/main_screen.dart</span>
            <button
              type="button"
              onClick={() => handleCopy(mainScreenCode)}
              className="p-1.5 rounded hover:bg-neutral-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Copier le code"
            >
              {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Clipboard size={12} />}
            </button>
          </div>
          <div className="flex-grow p-3 font-mono text-[9px] text-zinc-400 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-zinc-900">
            {mainScreenCode}
          </div>
        </div>
      )}

      {/* QUICK TESTS AND ACTIONS CONTROLLERS */}
      <div className="flex flex-col gap-2 mt-auto bg-[#0a0a0a] p-3 rounded-xl border border-neutral-900 shrink-0" id="companion-controls">
        <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-600 block">PANNEAU DE TESTS RAPIDES</span>

        <p className="text-[9px] text-neutral-500 leading-normal mb-1">
          Pour tester l'arbre de compétences à 100% ou réinitialiser le simulateur :
        </p>

        <div className="flex flex-col gap-2" id="companion-btn-stack">
          {/* Simulate 100 */}
          <button
            type="button"
            onClick={triggerSimulate100}
            className="w-full py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-[10px] uppercase font-mono font-bold text-amber-500 hover:text-amber-450 transition-colors cursor-pointer"
            id="comp-btn-simulate-100"
          >
            🚀 Débloquer le Secret (Simuler 100%)
          </button>

          {/* Reset database */}
          <button
            type="button"
            onClick={triggerResetDB}
            className="w-full py-2 bg-neutral-900/50 hover:bg-rose-955/15 border border-neutral-900/80 hover:border-rose-900/20 rounded-lg text-[10px] uppercase font-mono text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
            id="comp-btn-reset-db"
          >
            🔄 Réinitialiser la Base Locale
          </button>
        </div>

        <div className="text-[8px] font-mono text-neutral-700 text-center mt-1">
          LIVRABLES SPRINT 4 PRÊTS ET EN PROD !
        </div>
      </div>

    </div>
  );
};

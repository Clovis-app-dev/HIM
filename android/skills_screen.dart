import 'package:flutter/material';
import 'database_helper.dart';

class SkillsScreen extends StatefulWidget {
  const SkillsScreen({Key? key}) : super(key: key);

  @override
  _SkillsScreenState createState() => _SkillsScreenState();
}

class _SkillsScreenState extends State<SkillsScreen> {
  List<Map<String, dynamic>> _allQuests = [];
  bool _isLoading = true;
  String? _selectedCategory; // If null, display main categories grid; else display category detail

  // Admin form controllers
  final TextEditingController _newQuestController = TextEditingController();

  final List<String> _categories = [
    'Argent',
    'Discipline',
    'Physique',
    'Beauté',
    'Charisme & Élégance',
    'Aisance Sociale'
  ];

  @override
  void initState() {
    super.initState();
    _loadQuests();
  }

  @override
  void dispose() {
    _newQuestController.dispose();
    super.dispose();
  }

  Future<void> _loadQuests() async {
    setState(() => _isLoading = true);
    final data = await DatabaseHelper.instance.getAllQuests();
    setState(() {
      _allQuests = data;
      _isLoading = false;
    });
  }

  // Add custom quest manually
  Future<void> _addNewQuest(String category) async {
    final title = _newQuestController.text.trim();
    if (title.isEmpty) return;

    await DatabaseHelper.instance.insertCustomQuest(category, title);
    _newQuestController.clear();
    await _loadQuests();
    
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Objectif ajouté avec succès dans la base SQL.'),
        backgroundColor: Color(0xFF10B981),
        duration: Duration(seconds: 1),
      ),
    );
  }

  // Delete quest manually
  Future<void> _deleteQuest(int questId) async {
    await DatabaseHelper.instance.deleteQuest(questId);
    await _loadQuests();

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text("Objectif supprimé de l'Arbre."),
        backgroundColor: Colors.redAccent,
        duration: Duration(seconds: 1),
      ),
    );
  }

  // Toggle checkbox
  Future<void> _toggleQuest(int questId, bool currentStatus) async {
    await DatabaseHelper.instance.updateQuestStatus(questId, !currentStatus);
    await _loadQuests();
  }

  // Helpers to fetch data & calculate ranks per category
  List<Map<String, dynamic>> _getQuestsForCategory(String category) {
    return _allQuests.where((q) => q['category'] == category).toList();
  }

  int _getCompletedCount(String category) {
    return _getQuestsForCategory(category)
        .where((q) => q['is_completed'] == 1)
        .length;
  }

  // PROGRESSION FORMULA :
  // Starts at Rank 1.
  // Every 3 completed quests adds +1 to the Rank.
  int _calculateRank(int completedCount) {
    return 1 + (completedCount ~/ 3);
  }

  IconData _getCategoryIcon(String category) {
    switch (category) {
      case 'Argent':
        return Icons.attach_money_rounded;
      case 'Discipline':
        return Icons.shield_rounded;
      case 'Physique':
        return Icons.fitness_center_rounded;
      case 'Beauté':
        return Icons.auto_awesome_rounded;
      case 'Charisme & Élégance':
        return Icons.workspace_premium_rounded;
      case 'Aisance Sociale':
        return Icons.forum_rounded;
      default:
        return Icons.star_border_rounded;
    }
  }

  Color _getCategoryColor(String category) {
    switch (category) {
      case 'Argent':
        return const Color(0xFF10B981); // Emerald
      case 'Discipline':
        return const Color(0xFFFBBF24); // Gold / Amber
      case 'Physique':
        return const Color(0xFF38BDF8); // Sky blue
      case 'Beauté':
        return const Color(0xFFFB7185); // Rose
      case 'Charisme & Élégance':
        return const Color(0xFFA78BFA); // Purple
      case 'Aisance Sociale':
        return const Color(0xFF818CF8); // Indigo
      default:
        return Colors.white24;
    }
  }

  String _getCategoryDescription(String category) {
    switch (category) {
      case 'Argent':
        return 'Bâtir son empire financier. Devenir libre, indépendant et souverain.';
      case 'Discipline':
        return 'La maîtrise de soi absolue. Faire ce qui doit être fait sans négocier.';
      case 'Physique':
        return "Forger un temple d'acier. Force brute, endurance et puissance explosive.";
      case 'Beauté':
        return 'Optimiser sa génétique. Allure impeccable, hygiène totale et charisme physique.';
      case 'Charisme & Élégance':
        return 'Présence royale. Inspirer le respect sans dire un mot. Éloquence innée.';
      case 'Aisance Sociale':
        return "Naviguer dans n'importe quelle sphère. Briser la glace à volonté.";
      default:
        return '';
    }
  }

  @override
  Widget build(BuildContext context) {
    const backgroundColor = Color(0xFF080808);
    const cardColor = Color(0xFF141414);

    return Theme(
      data: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: backgroundColor,
        colorScheme: const ColorScheme.dark(
          primary: Colors.white,
          surface: cardColor,
        ),
      ),
      child: Scaffold(
        appBar: AppBar(
          title: Text(
            _selectedCategory == null
                ? 'HIM • ARBRE DE COMPÉTENCES'
                : _selectedCategory!.toUpperCase(),
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.grey,
            ),
          ),
          leading: _selectedCategory != null
              ? IconButton(
                  icon: const Icon(Icons.arrow_back_ios_new_rounded, size: 16),
                  onPressed: () {
                    setState(() {
                      _selectedCategory = null;
                    });
                  },
                )
              : null,
          centerTitle: true,
          backgroundColor: backgroundColor,
          elevation: 0,
          bottom: PreferredSize(
            preferredSize: const Size.fromHeight(1.0),
            child: Container(
              color: Colors.grey.withOpacity(0.1),
              height: 1.0,
            ),
          ),
        ),
        body: _isLoading
            ? const Center(child: CircularProgressIndicator(color: Colors.white))
            : _selectedCategory == null
                ? _buildMainCategoriesGrid(cardColor)
                : _buildCategoryDetailView(cardColor, _selectedCategory!),
      ),
    );
  }

  // Widget 1: Main grid listing the 6 categories/sectors
  Widget _buildMainCategoriesGrid(Color cardColor) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Text
          const Text(
            'NORMES EXTRÊMES DE SOUVERAINETÉ',
            style: TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.bold,
              color: Colors.amberAccent,
              letterSpacing: 1.2,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            "Visualise et élève tes rangs d'aptitude. Un rang supérieur débloque une nouvelle échelle d'assurance.",
            style: TextStyle(fontSize: 12, color: Colors.grey),
          ),
          const SizedBox(height: 20),

          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 0.88,
            ),
            itemCount: _categories.length,
            itemBuilder: (context, index) {
              final cat = _categories[index];
              final catColor = _getCategoryColor(cat);
              final icon = _getCategoryIcon(cat);
              
              final quests = _getQuestsForCategory(cat);
              final completedCount = _getCompletedCount(cat);
              final totalCount = quests.length;
              final rank = _calculateRank(completedCount);
              
              final progress = totalCount > 0 ? (completedCount / totalCount) : 0.0;

              return InkWell(
                onTap: () {
                  setState(() {
                    _selectedCategory = cat;
                  });
                },
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: cardColor,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: catColor.withOpacity(0.12),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Header: Icon + Promotion Badge
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: catColor.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(icon, color: catColor, size: 20),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                            decoration: BoxDecoration(
                              color: rank > 1 ? const Color(0xFF065F46) : Colors.black45,
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(
                                color: rank > 1 ? const Color(0xFF10B981).withOpacity(0.5) : Colors.transparent,
                                width: 0.5,
                              ),
                            ),
                            child: Text(
                              'RANG $rank',
                              style: TextStyle(
                                fontSize: 9,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'monospace',
                                color: rank > 1 ? const Color(0xFF34D399) : Colors.grey,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),

                      // Category Title
                      Text(
                        cat,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),

                      // Sub-description
                      Expanded(
                        child: Text(
                          _getCategoryDescription(cat),
                          style: const TextStyle(
                            fontSize: 9.5,
                            color: Colors.grey,
                            height: 1.3,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),

                      // Progress percentage representation
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                "PROG.",
                                style: TextStyle(
                                    fontSize: 8,
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.bold,
                                    color: catColor),
                              ),
                              Text(
                                "$completedCount/$totalCount",
                                style: const TextStyle(
                                    fontSize: 8.5,
                                    fontFamily: 'monospace',
                                    color: Colors.grey),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(2),
                            child: LinearProgressIndicator(
                              value: progress,
                              backgroundColor: Colors.white.withOpacity(0.04),
                              valueColor: AlwaysStoppedAnimation<Color>(catColor),
                              minHeight: 2,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  // Widget 2: Detailed category page containing rank thresholds and quest checkboxes
  Widget _buildCategoryDetailView(Color cardColor, String category) {
    final catColor = _getCategoryColor(category);
    final icon = _getCategoryIcon(category);

    final quests = _getQuestsForCategory(category);
    final completedCount = _getCompletedCount(category);
    final rank = _calculateRank(completedCount);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Expanded Hero Card for Category
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: cardColor,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: catColor.withOpacity(0.15)),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: catColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(icon, color: catColor, size: 28),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        category.toUpperCase(),
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.extrabold,
                          color: Colors.white,
                          letterSpacing: 0.5,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        _getCategoryDescription(category),
                        style: const TextStyle(fontSize: 10, color: Colors.grey),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // PROGRESSION AND PALIERS UNLOCKED
          const Text(
            'ESTIMATION DU PONT DE PROGRÈS',
            style: TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.grey,
            ),
          ),
          const SizedBox(height: 8),

          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: cardColor,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.white.withOpacity(0.02)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'NIVEAU DE DISCIPLINE',
                      style: TextStyle(fontSize: 10, color: Colors.grey),
                    ),
                    Text(
                      'RANG $rank',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'monospace',
                        color: catColor,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Map of Masteries
                _buildProgressionMilestoneRow(
                  title: "Palier 1 : Initié",
                  description: "Niveau élémentaire d'entrée",
                  requiredQuests: 0,
                  currentCompleted: completedCount,
                  color: catColor,
                ),
                _buildProgressionMilestoneRow(
                  title: "Palier 2 : Disciple",
                  description: "Soumission de l'Ancien Moi, rigueur",
                  requiredQuests: 3,
                  currentCompleted: completedCount,
                  color: catColor,
                ),
                _buildProgressionMilestoneRow(
                  title: "Palier 3 : Maître",
                  description: "Habitudes d'alignement naturel",
                  requiredQuests: 6,
                  currentCompleted: completedCount,
                  color: catColor,
                ),
                _buildProgressionMilestoneRow(
                  title: "Palier 4 : Souverain (HIM)",
                  description: "Métamorphose et rayonnement complet",
                  requiredQuests: 9,
                  currentCompleted: completedCount,
                  color: catColor,
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // QUESTS CHECKBOXES (THE CORE TREE)
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'OBJECTIFS DE DISCIPLINE ET ACTIONS',
                style: TextStyle(
                  fontSize: 9,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.2,
                  color: Colors.grey,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: Colors.black45,
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  '$completedCount/${quests.length} VALIDÉ(S)',
                  style: const TextStyle(
                    fontSize: 8,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'monospace',
                    color: Colors.grey,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          quests.isEmpty
              ? Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 24),
                  decoration: BoxDecoration(
                    color: cardColor,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Center(
                    child: Text(
                      'Aucun objectif configuré pour le moment.',
                      style: TextStyle(color: Colors.grey, fontSize: 11),
                    ),
                  ),
                )
              : ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: quests.length,
                  separatorBuilder: (context, idx) => const SizedBox(height: 8),
                  itemBuilder: (context, idx) {
                    final item = quests[idx];
                    final int id = item['id'];
                    final String title = item['title'];
                    final bool isCompleted = item['is_completed'] == 1;

                    return Container(
                      padding: const EdgeInsets.only(left: 8, right: 12, top: 4, bottom: 4),
                      decoration: BoxDecoration(
                        color: cardColor,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isCompleted
                              ? catColor.withOpacity(0.08)
                              : Colors.white.withOpacity(0.02),
                        ),
                      ),
                      child: Row(
                        children: [
                          // Custom Checkbox
                          Checkbox(
                            value: isCompleted,
                            activeColor: catColor,
                            checkColor: Colors.black,
                            onChanged: (_) => _toggleQuest(id, isCompleted),
                          ),
                          const SizedBox(width: 4),
                          Expanded(
                            child: Text(
                              title,
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.medium,
                                decoration: isCompleted
                                    ? TextDecoration.lineThrough
                                    : TextDecoration.none,
                                color: isCompleted ? Colors.grey : Colors.white,
                              ),
                            ),
                          ),

                          // Delete Action (Simple manual administration)
                          IconButton(
                            icon: const Icon(Icons.delete_outline_rounded,
                                size: 18, color: Colors.redAccent),
                            onPressed: () => _deleteQuest(id),
                            tooltip: 'Supprimer',
                          ),
                        ],
                      ),
                    );
                  },
                ),
          const SizedBox(height: 24),

          // ADMIN INTERFACE PANEL (Immediate in-app configuration)
          const Text(
            "PANEL D'ADMINISTRATION DE L'ARBRE",
            style: TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.grey,
            ),
          ),
          const SizedBox(height: 8),

          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: cardColor,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.redAccent.withOpacity(0.1)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.admin_panel_settings, size: 14, color: Colors.redAccent),
                    SizedBox(width: 6),
                    Text(
                      'AJOUTER MANUELLEMENT UNE QUÊTE',
                      style: TextStyle(
                        fontSize: 9.5,
                        fontWeight: FontWeight.bold,
                        color: Colors.redAccent,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                
                TextField(
                  controller: _newQuestController,
                  style: const TextStyle(fontSize: 12, color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Ex: Atteindre 15% de masse graisseuse',
                    hintStyle: TextStyle(color: Colors.grey.withOpacity(0.5), fontSize: 11),
                    fillColor: Colors.black38,
                    filled: true,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: Colors.white10),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: BorderSide(color: catColor),
                    ),
                  ),
                ),
                const SizedBox(height: 12),

                SizedBox(
                  width: double.infinity,
                  height: 38,
                  child: ElevatedButton(
                    onPressed: () => _addNewQuest(category),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: Colors.black,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                    child: const Text(
                      'INJECTER DANS LA COMPÉTENCE',
                      style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  // Visual Lock/Unlock Stage Row builder
  Widget _buildProgressionMilestoneRow({
    required String title,
    required String description,
    required int requiredQuests,
    required int currentCompleted,
    required Color color,
  }) {
    final bool isUnlocked = currentCompleted >= requiredQuests;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6.0),
      child: Row(
        children: [
          Icon(
            isUnlocked ? Icons.lock_open_rounded : Icons.lock_outline_rounded,
            size: 14,
            color: isUnlocked ? color : Colors.grey.withOpacity(0.4),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title.toUpperCase(),
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: isUnlocked ? Colors.white : Colors.grey.withOpacity(0.4),
                  ),
                ),
                Text(
                  description,
                  style: TextStyle(
                    fontSize: 8.5,
                    color: isUnlocked ? Colors.grey : Colors.grey.withOpacity(0.3),
                  ),
                ),
              ],
            ),
          ),
          Text(
            isUnlocked
                ? 'ACQUIS'
                : 'REQUIS: ${requiredQuests - currentCompleted} QUÊTE(S)',
            style: TextStyle(
              fontSize: 8,
              fontFamily: 'monospace',
              fontWeight: FontWeight.bold,
              color: isUnlocked ? color : Colors.grey.withOpacity(0.4),
            ),
          ),
        ],
      ),
    );
  }
}

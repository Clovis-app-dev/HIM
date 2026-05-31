import 'package:flutter/material';
import 'database_helper.dart';

class JournalScreen extends StatefulWidget {
  const JournalScreen({Key? key}) : super(key: key);

  @override
  _JournalScreenState createState() => _JournalScreenState();
}

class _JournalScreenState extends State<JournalScreen> {
  final TextEditingController _actionController = TextEditingController();
  double _durationValue = 1.5; // Default duration in hours
  List<Map<String, dynamic>> _todayEntries = [];
  double _todayScore = 0.0;
  bool _isLoading = true;

  // Helper string representation of today for sqlite queries
  String get _todayDateString {
    final now = DateTime.now();
    return "${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}";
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

  // Load and refresh today's list of actions from the SQLite database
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

  // Add new journal activity
  Future<void> _addJournalEntry() async {
    final actionText = _actionController.text.trim();
    if (actionText.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Veuillez saisir une action avant de valider."),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    await DatabaseHelper.instance.insertJournalEntry(
      actionText,
      _durationValue,
      _todayDateString,
    );

    _actionController.clear();
    setState(() {
      _durationValue = 1.5; // Reset back to default
    });

    _refreshEntries();

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text("Action enregistrée dans le journal."),
        backgroundColor: Color(0xFF10B981), // Emerald green
      ),
    );
  }

  // Delete an item from the database
  Future<void> _deleteEntry(int id) async {
    await DatabaseHelper.instance.deleteJournalEntry(id);
    _refreshEntries();

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text("Action supprimée."),
        backgroundColor: Colors.grey,
      ),
    );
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
    // Aesthetic minimalistic dark theme colors
    const backgroundColor = Color(0xFF080808);
    const cardColor = Color(0xFF141414);
    const accentColor = Color(0xFFFBBF24); // Amber gold
    const textColor = Colors.white;
    const subtitleColor = Colors.grey;

    return Theme(
      data: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: backgroundColor,
        colorScheme: const ColorScheme.dark(
          primary: accentColor,
          surface: cardColor,
        ),
      ),
      child: Scaffold(
        appBar: AppBar(
          title: Text(
            'HIM • SCORE DU JOUR: ${_todayScore.toStringAsFixed(1)} PTS',
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.white,
            ),
          ),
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
        body: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Section Title
              const Text(
                'SAISIE D\'ACTION DU JOUR',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.2,
                  color: accentColor,
                ),
              ),
              const SizedBox(height: 12),

              // Form logger box
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: cardColor,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.grey.withOpacity(0.08)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Field 1: Action Description Input
                    const Text(
                      'Qu\'avez-vous accompli ?',
                      style: TextStyle(fontSize: 11, color: subtitleColor, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _actionController,
                      style: const TextStyle(fontSize: 13, color: textColor),
                      decoration: InputDecoration(
                        filled: true,
                        fillColor: backgroundColor,
                        hintText: 'Ex: Programmation intense, Entraînement Cardio...',
                        hintStyle: TextStyle(color: Colors.grey.withOpacity(0.4), fontSize: 13),
                        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(8),
                          borderSide: BorderSide.none,
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(8),
                          borderSide: const BorderSide(color: accentColor, width: 1.0),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Field 2: Slider input with indicator label
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Durée de l\'action',
                          style: TextStyle(fontSize: 11, color: subtitleColor, fontWeight: FontWeight.bold),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: accentColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(6),
                            border: Border.all(color: accentColor.withOpacity(0.2)),
                          ),
                          child: Text(
                            "${_durationValue.toStringAsFixed(1)} h",
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'monospace',
                              color: accentColor,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),

                    // Slider (from 0.5 to 8.0, with divisions of 0.5)
                    SliderTheme(
                      data: SliderTheme.of(context).copyWith(
                        activeTrackColor: accentColor,
                        inactiveTrackColor: Colors.grey.withOpacity(0.2),
                        thumbColor: Colors.white,
                        valueIndicatorColor: accentColor,
                        overlayColor: accentColor.withOpacity(0.12),
                      ),
                      child: Slider(
                        value: _durationValue,
                        min: 0.5,
                        max: 8.0,
                        divisions: 15, // ((8.0 - 0.5) / 0.5) = 15 divisions
                        label: "${_durationValue.toStringAsFixed(1)}h",
                        onChanged: (double val) {
                          setState(() {
                            _durationValue = val;
                          });
                        },
                      ),
                    ),
                    
                    const SizedBox(height: 16),

                    // Submit Button
                    SizedBox(
                      width: double.infinity,
                      height: 44,
                      child: ElevatedButton.icon(
                        icon: const Icon(Icons.add, size: 18),
                        label: const Text('ENREGISTRER L\'ACTION'),
                        onPressed: _addJournalEntry,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: backgroundColor,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                          textStyle: const TextStyle(
                            fontSize: 11, 
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.0,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Title for today's log entries list
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'HISTORIQUE DU JOUR',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                      color: subtitleColor,
                    ),
                  ),
                  Text(
                    '${_todayEntries.length} Saisis',
                    style: const TextStyle(fontSize: 10, fontFamily: 'monospace', color: subtitleColor),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // Scrollable action log entries list
              Expanded(
                child: _isLoading
                    ? const Center(child: CircularProgressIndicator(color: accentColor))
                    : _todayEntries.isEmpty
                        ? Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.calendar_today_outlined, size: 24, color: Colors.grey.withOpacity(0.2)),
                                const SizedBox(height: 8),
                                const Text(
                                  'Aucune action enregistrée aujourd\'hui.',
                                  style: TextStyle(fontSize: 11, color: Colors.grey),
                                ),
                              ],
                            ),
                          )
                        : ListView.separated(
                            itemCount: _todayEntries.length,
                            separatorBuilder: (context, index) => const SizedBox(height: 8),
                            itemBuilder: (context, index) {
                              final item = _todayEntries[index];
                              return Container(
                                decoration: BoxDecoration(
                                  color: cardColor,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: Colors.grey.withOpacity(0.04)),
                                ),
                                child: ListTile(
                                  contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                                  leading: Container(
                                    padding: const EdgeInsets.all(8),
                                    decoration: BoxDecoration(
                                      color: backgroundColor,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: const Icon(
                                      Icons.offline_bolt_outlined,
                                      size: 16,
                                      color: accentColor,
                                    ),
                                  ),
                                  title: Text(
                                    item['action'],
                                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: textColor),
                                  ),
                                  subtitle: Text(
                                    "Durée: ${item['duration']}h",
                                    style: const TextStyle(fontSize: 10, color: subtitleColor, fontFamily: 'monospace'),
                                  ),
                                  trailing: SizedBox(
                                    width: 100,
                                    child: Row(
                                      mainAxisAlignment: MainAxisAlignment.end,
                                      children: [
                                        // Points indicator
                                        (() {
                                          final pts = _calculateEntryPoints(item['action'], (item['duration'] as num).toDouble());
                                          return Text(
                                            pts > 0 ? "+${pts.toStringAsFixed(1)}" : pts.toStringAsFixed(1),
                                            style: TextStyle(
                                              fontSize: 11,
                                              fontWeight: FontWeight.bold,
                                              fontFamily: 'monospace',
                                              color: pts > 0 ? const Color(0xFF10B981) : pts < 0 ? const Color(0xFFEF4444) : Colors.grey,
                                            ),
                                          );
                                        })(),
                                        const SizedBox(width: 8),
                                        IconButton(
                                          icon: const Icon(Icons.delete_outline, size: 18, color: Colors.redAccent),
                                          onPressed: () => _deleteEntry(item['id']),
                                          padding: EdgeInsets.zero,
                                          constraints: const BoxConstraints(),
                                          tooltip: 'Supprimer',
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

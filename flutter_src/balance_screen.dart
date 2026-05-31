import 'package:flutter/material';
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
    
    // Calculate the 7-day average score
    final avg = await DatabaseHelper.instance.getAverageSevenDaysScore();
    
    // Retrieve individual daily scores for the breakdown list
    final List<Map<String, dynamic>> details = [];
    final now = DateTime.now();
    for (int i = 0; i < 7; i++) {
      final date = now.subtract(Duration(days: i));
      final dateStr = "${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}";
      final score = await DatabaseHelper.instance.calculateDailyScore(dateStr);
      
      // Determine human-friendly day label (Lun, Mar, etc.)
      final List<String> weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      final label = weekdays[date.weekday - 1];
      
      details.add({
        'dateStr': dateStr,
        'label': i == 0 ? 'Auj.' : label,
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
    const backgroundColor = Color(0xFF080808);
    const cardColor = Color(0xFF141414);
    const textLightColor = Colors.white;
    const textMutedColor = Colors.grey;

    // Define alignment calculations
    // Center is 0.0, max positive is +20.0, max negative is -10.0
    const double maxPositive = 20.0;
    const double maxNegative = -10.0;
    
    // Scale alignment value between -1.0 (extreme left) and 1.0 (extreme right)
    double pointerOffset = 0.0;
    if (_averageScore > 0) {
      pointerOffset = (_averageScore / maxPositive).clamp(0.0, 1.0);
    } else if (_averageScore < 0) {
      // Goes left towards -1.0
      pointerOffset = (_averageScore / maxNegative.abs()).clamp(-1.0, 0.0);
    }

    // Alignment percentage logic
    String alignmentSentence = "Équilibre parfait (0% de tangage)";
    double percentage = 0.0;
    if (_averageScore > 0) {
      percentage = (_averageScore / maxPositive * 100).clamp(0.0, 100.0);
      alignmentSentence = "Aligné à ${percentage.toStringAsFixed(0)}% avec HIM";
    } else if (_averageScore < 0) {
      percentage = (_averageScore.abs() / maxNegative.abs() * 100).clamp(0.0, 100.0);
      alignmentSentence = "Dérive de ${percentage.toStringAsFixed(0)}% vers l'Ancien Moi";
    }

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
          title: const Text(
            'HIM • SYSTEM CLASSIQUE DE TANGAGE',
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
              color: Colors.grey,
            ),
          ),
          centerTitle: true,
          backgroundColor: backgroundColor,
          elevation: 0,
          actions: [
            IconButton(
              icon: const Icon(Icons.refresh, size: 18),
              onPressed: _loadBalanceData,
            )
          ],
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
            : SingleChildScrollView(
                padding: const EdgeInsets.all(20.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Average big score metric
                    Center(
                      child: Column(
                        children: [
                          const Text(
                            'MOYENNE SUR 7 JOURS',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.5,
                              color: textMutedColor,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            _averageScore > 0 
                                ? "+${_averageScore.toStringAsFixed(1)}" 
                                : _averageScore.toStringAsFixed(1),
                            style: TextStyle(
                              fontSize: 48,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'monospace',
                              color: _averageScore > 0
                                  ? Colors.white
                                  : _averageScore < 0 
                                      ? Colors.redAccent 
                                      : Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            _averageScore >= 0 
                                ? "Mouvements vers la souveraineté" 
                                : "Alerte de discipline : Dérive passive",
                            style: TextStyle(
                              fontSize: 11,
                              color: _averageScore >= 0 ? Colors.grey : Colors.redAccent.withOpacity(0.8),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 40),

                    // TANGAGE GAUGE CARD BLOCK
                    const Text(
                      'TANGAGE DE DISCIPLINE',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                        color: textMutedColor,
                      ),
                    ),
                    const SizedBox(height: 12),

                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 32),
                      decoration: BoxDecoration(
                        color: cardColor,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: Colors.grey.withOpacity(0.04)),
                      ),
                      child: Column(
                        children: [
                          // Graphic Axis Track (With Split Gradients)
                          Stack(
                            alignment: Alignment.center,
                            children: [
                              // The background slider line track
                              Container(
                                height: 6,
                                width: double.infinity,
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(3),
                                  gradient: const LinearGradient(
                                    colors: [
                                      Color(0xFF3F0000), // Very dark red representing Ancien Moi
                                      Color(0xFF141414), // Dark Center midpoint (0)
                                      Color(0xFFFFFFFF), // Brilliant white representing HIM
                                    ],
                                    stops: [0.0, 0.5, 1.0],
                                  ),
                                ),
                              ),

                              // Dynamic cursor thumb overlay
                              // pointerOffset ranges from -1.0 to 1.0
                              Align(
                                alignment: Alignment(pointerOffset, 0),
                                child: Container(
                                  width: 24,
                                  height: 24,
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    shape: BoxShape.circle,
                                    boxShadow: [
                                      BoxShadow(
                                        color: Colors.white.withOpacity(pointerOffset > 0 ? pointerOffset * 0.6 : 0.2),
                                        blurRadius: 12,
                                        spreadRadius: 2,
                                      ),
                                    ],
                                    border: Border.all(
                                      color: Colors.black,
                                      width: 4,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 20),

                          // Text Labels under the gauge track
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text(
                                '← ANCIEN MOI',
                                style: TextStyle(
                                  fontSize: 8.5,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.redAccent,
                                  fontFamily: 'monospace',
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: Colors.black38,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'MID 0',
                                  style: TextStyle(
                                    fontSize: 8,
                                    color: Colors.grey,
                                    fontFamily: 'monospace',
                                  ),
                                ),
                              ),
                              const Text(
                                'METAMORPHOSE (HIM) →',
                                style: TextStyle(
                                  fontSize: 8.5,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white,
                                  fontFamily: 'monospace',
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Factual Alignment Sentence
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
                      decoration: BoxDecoration(
                        color: _averageScore >= 0 
                            ? Colors.white.withOpacity(0.04) 
                            : Colors.redAccent.withOpacity(0.04),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: _averageScore >= 0 
                              ? Colors.white.withOpacity(0.08) 
                              : Colors.redAccent.withOpacity(0.1),
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            _averageScore >= 0 ? Icons.offline_bolt : Icons.warning_amber_rounded,
                            color: _averageScore >= 0 ? Colors.white : Colors.redAccent,
                            size: 16,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              alignmentSentence.toUpperCase(),
                              style: TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.bold,
                                color: _averageScore >= 0 ? Colors.white : Colors.redAccent,
                                letterSpacing: 0.5,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 32),

                    // THE SEVEN DAYS HISTORY BREAKDOWN LIST
                    const Text(
                      'COMPTE CORDE SUR 7 JOURS',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                        color: textMutedColor,
                      ),
                    ),
                    const SizedBox(height: 12),

                    ListView.separated(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _weeklyDetails.length,
                      separatorBuilder: (context, index) => const SizedBox(height: 8),
                      itemBuilder: (context, index) {
                        final item = _weeklyDetails[index];
                        final double score = item['score'];
                        return Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                          decoration: BoxDecoration(
                            color: cardColor,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.grey.withOpacity(0.03)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                item['label'],
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: textLightColor,
                                ),
                              ),
                              Text(
                                score > 0 ? "+${score.toStringAsFixed(1)}" : score.toStringAsFixed(1),
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  fontFamily: 'monospace',
                                  color: score > 0 
                                      ? const Color(0xFF10B981) 
                                      : score < 0 
                                          ? Colors.redAccent 
                                          : Colors.grey,
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                    ),
                  ],
                ),
              ),
      ),
    );
  }
}

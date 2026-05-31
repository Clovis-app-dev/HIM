import 'package:flutter/material';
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
    const backgroundColor = Color(0xFF080808);
    const cardColor = Color(0xFF141414);
    const accentColor = Color(0xFFFBBF24); // Amber gold / raw metal

    return Theme(
      data: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: backgroundColor,
        colorScheme: const ColorScheme.dark(
          primary: accentColor,
          surface: cardColor,
        ),
      ),
      child: Scaffold(
        body: _screens[_currentIndex],
        bottomNavigationBar: Container(
          decoration: BoxDecoration(
            border: Border(
              top: BorderSide(
                color: Colors.grey.withOpacity(0.1),
                width: 1.0,
              ),
            ),
          ),
          child: BottomNavigationBar(
            currentIndex: _currentIndex,
            onTap: (index) {
              setState(() {
                _currentIndex = index;
              });
            },
            backgroundColor: backgroundColor,
            selectedItemColor: Colors.white,
            unselectedItemColor: Colors.grey.withOpacity(0.4),
            selectedFontSize: 11,
            unselectedFontSize: 11,
            selectedLabelStyle: const TextStyle(fontWeight: FontWeight.bold, letterSpacing: 0.5),
            unselectedLabelStyle: const TextStyle(fontWeight: FontWeight.medium, letterSpacing: 0.5),
            type: BottomNavigationBarType.fixed,
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.compare_arrows_rounded, size: 20),
                activeIcon: Icon(Icons.compare_arrows_rounded, color: Colors.white, size: 22),
                label: 'LA BALANCE',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.edit_calendar_outlined, size: 20),
                activeIcon: Icon(Icons.edit_calendar_rounded, color: Colors.white, size: 22),
                label: 'JOURNAL',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.bubble_chart_outlined, size: 20),
                activeIcon: Icon(Icons.bubble_chart, color: Colors.white, size: 22),
                label: 'ARBRE',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

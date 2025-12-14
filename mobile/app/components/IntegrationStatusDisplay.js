/**
 * Integration Status Display Component
 * Shows real-time integration validation status in development
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet, Platform } from 'react-native';
import integrationTestRunner from '../utils/integration-test-runner';

const IntegrationStatusDisplay = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    try {
      const results = await integrationTestRunner.runIntegrationTests();
      setTestResults(results);
    } catch (error) {
      console.error('Integration tests failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const runAutoFix = async () => {
    setIsRunning(true);
    try {
      await integrationTestRunner.autoFixIntegrations();
      // Re-run tests after auto-fix
      await runTests();
    } catch (error) {
      console.error('Auto-fix failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  // Only show in development
  if (!__DEV__) {
    return null;
  }

  return (
    <>
      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setIsVisible(true)}
      >
        <Text style={styles.fabText}>🔍</Text>
      </TouchableOpacity>

      {/* Integration Status Modal */}
      <Modal
        visible={isVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Integration Status</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsVisible(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
              {testResults ? (
                <View>
                  <View style={styles.summary}>
                    <Text style={styles.summaryText}>
                      Score: {testResults.passCount}/{testResults.totalTests} ({testResults.percentage}%)
                    </Text>
                    <Text style={[
                      styles.statusText,
                      { color: testResults.allPassed ? '#4CAF50' : '#FF5722' }
                    ]}>
                      {testResults.allPassed ? '✅ ALL PASSED' : '⚠️ NEEDS ATTENTION'}
                    </Text>
                  </View>

                  <View style={styles.resultsContainer}>
                    {Object.entries(testResults.results).map(([name, passed]) => (
                      <View key={name} style={styles.resultRow}>
                        <Text style={styles.resultIcon}>
                          {passed ? '✅' : '❌'}
                        </Text>
                        <Text style={[
                          styles.resultText,
                          { color: passed ? '#4CAF50' : '#FF5722' }
                        ]}>
                          {name}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={styles.noResults}>
                  <Text style={styles.noResultsText}>
                    No test results yet. Run integration tests to see status.
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.testButton]}
                onPress={runTests}
                disabled={isRunning}
              >
                <Text style={styles.buttonText}>
                  {isRunning ? '⏳ Running...' : '🧪 Run Tests'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.fixButton]}
                onPress={runAutoFix}
                disabled={isRunning}
              >
                <Text style={styles.buttonText}>
                  {isRunning ? '⏳ Fixing...' : '🔧 Auto Fix'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.info}>
              <Text style={styles.infoText}>
                Platform: {Platform.OS} | Environment: {__DEV__ ? 'Development' : 'Production'}
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    zIndex: 1000,
  },
  fabText: {
    fontSize: 20,
    color: 'white',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  content: {
    maxHeight: 400,
  },
  summary: {
    padding: 16,
    backgroundColor: '#F8F9FA',
    margin: 16,
    borderRadius: 8,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultsContainer: {
    padding: 16,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  resultIcon: {
    fontSize: 16,
    marginRight: 12,
    width: 20,
  },
  resultText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  noResults: {
    padding: 32,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButton: {
    backgroundColor: '#2196F3',
  },
  fixButton: {
    backgroundColor: '#FF9800',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  info: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#F8F9FA',
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default IntegrationStatusDisplay;
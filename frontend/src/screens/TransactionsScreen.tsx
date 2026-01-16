import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card } from 'react-native-paper';
import { useTransactionStore } from '../store/useTransactionStore';
import { apiService } from '../services/api';
import { Transaction } from '../types';

export default function TransactionsScreen() {
  const { transactions, setTransactions, setLoading, loading } = useTransactionStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <Card style={styles.transactionCard}>
      <Card.Content>
        <View style={styles.transactionHeader}>
          <Text style={styles.merchant}>{item.merchant || 'Unknown Merchant'}</Text>
          <Text style={[
            styles.amount,
            { color: item.type === 'credit' ? '#4CAF50' : '#F44336' }
          ]}>
            {item.type === 'credit' ? '+' : '-'}₹{item.amount.toFixed(2)}
          </Text>
        </View>
        
        <View style={styles.transactionDetails}>
          <Text style={styles.category}>Category: {item.category}</Text>
          <Text style={styles.type}>Type: {item.type.toUpperCase()}</Text>
        </View>
        
        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </Text>
        
        {item.balance !== undefined && item.balance !== null && (
          <Text style={styles.balance}>Balance: ₹{item.balance.toFixed(2)}</Text>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item, index) => `transaction-${index}`}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptyHint}>
              Add transactions via backend API to see them here
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 16,
  },
  transactionCard: {
    marginBottom: 12,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  merchant: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    color: '#333',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  category: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  type: {
    fontSize: 12,
    color: '#666',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  balance: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 18,
    marginBottom: 8,
  },
  emptyHint: {
    textAlign: 'center',
    color: '#bbb',
    fontSize: 12,
  },
});
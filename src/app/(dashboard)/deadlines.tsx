import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/theme";
import { useTasks } from "@/hooks/useTasks";
import { Task } from "@/service/task.service";
import { formatDueDate, getDaysDifference } from "@/utils/date";

const DeadlinesScreen = () => {
  const router = useRouter();
  const { tasks, loading, fetchTasks, toggleComplete } = useTasks();

  const upcomingList = useMemo(() => {
    return tasks
      .filter((t) => !t.isCompleted)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks]);

  const getCardStyle = (dueDate: string) => {
    const diff = getDaysDifference(dueDate);
    if (diff !== null && diff <= 1) {
      return { bg: Colors.dangerBg, accent: Colors.danger };
    }
    if (diff !== null && diff <= 7) {
      return { bg: Colors.infoBg, accent: Colors.primary };
    }
    return { bg: Colors.successBg, accent: Colors.success };
  };

  const handleMarkDone = (item: Task) => {
    Alert.alert("Complete Task", `Mark "${item.title}" as completed?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Complete",
        onPress: async () => {
          try {
            await toggleComplete(item.id, item.isCompleted);
          } catch {
            Alert.alert("Error", "Could not update task.");
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Task }) => {
    const theme = getCardStyle(item.dueDate);

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.bg }]}
        onPress={() =>
          router.push({
            pathname: "/task/form",
            params: { id: item.id },
          })
        }
      >
        <View style={styles.iconBox}>
          <MaterialIcons name="calendar-today" size={24} color={theme.accent} />
        </View>

        <View style={styles.info}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={[styles.dateText, { color: theme.accent }]}>
            {formatDueDate(item.dueDate)} • {item.subject}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => handleMarkDone(item)}
          style={styles.doneBtn}
          hitSlop={8}
        >
          <MaterialIcons
            name="check-circle-outline"
            size={24}
            color={theme.accent}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Upcoming Deadlines</Text>
        <Text style={styles.headerSub}>
          {upcomingList.length} pending deadline(s) sorted by due date
        </Text>
      </View>

      <FlatList
        data={upcomingList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchTasks} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <MaterialIcons
              name="event-available"
              size={52}
              color={Colors.success}
            />
            <Text style={styles.emptyTitle}>No Upcoming Deadlines</Text>
            <Text style={styles.emptySub}>
              Great job! All your study tasks are completed.
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerBanner}>
            <MaterialIcons name="alarm" size={32} color={Colors.primary} />
            <View style={styles.footerTextBox}>
              <Text style={styles.footerTitle}>Stay Ahead of Deadlines</Text>
              <Text style={styles.footerSub}>
                Tap any card to edit details or tap the check icon to complete.
              </Text>
            </View>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  headerSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  dateText: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 3,
  },
  doneBtn: {
    padding: 4,
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 50,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  footerBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryLight,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginTop: 12,
  },
  footerTextBox: {
    flex: 1,
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  footerSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

export default DeadlinesScreen;

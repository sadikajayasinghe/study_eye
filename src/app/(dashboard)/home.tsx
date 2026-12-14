import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { formatDueDate, getDaysDifference } from "@/utils/date";

const HomeScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { tasks, loading, fetchTasks } = useTasks();

  const studentName = user?.displayName?.trim() || "Student";

  const completedCount = useMemo(
    () => tasks.filter((t) => t.isCompleted).length,
    [tasks]
  );

  const pendingCount = tasks.length - completedCount;

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => !t.isCompleted)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 3);
  }, [tasks]);

  const urgentCount = useMemo(() => {
    return upcomingTasks.filter((t) => {
      const diff = getDaysDifference(t.dueDate);
      return diff !== null && diff <= 1;
    }).length;
  }, [upcomingTasks]);

  const handleNotificationPress = () => {
    if (upcomingTasks.length === 0) {
      Alert.alert("All Caught Up!", "You have no pending study deadlines.");
      return;
    }

    Alert.alert(
      "Study Reminder",
      `You have ${pendingCount} pending task(s). Next due: "${upcomingTasks[0].title}" (${formatDueDate(upcomingTasks[0].dueDate)}).`,
      [
        { text: "View Deadlines", onPress: () => router.push("/deadlines") },
        { text: "OK" },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={fetchTasks} />
      }
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.greeting}>Hello, {studentName}!</Text>
          <Text style={styles.subGreeting}>
            Keep going! You&apos;re doing great!
          </Text>
        </View>

        <TouchableOpacity
          style={styles.bellBtn}
          onPress={handleNotificationPress}
        >
          <MaterialIcons
            name="notifications-none"
            size={24}
            color={Colors.primary}
          />
          {urgentCount > 0 && <View style={styles.bellDot} />}
        </TouchableOpacity>
      </View>

      <View style={styles.totalCard}>
        <View style={styles.totalIconWrap}>
          <MaterialIcons
            name="calendar-today"
            size={30}
            color={Colors.primary}
          />
        </View>
        <View>
          <Text style={styles.totalLabel}>Total Tasks</Text>
          <Text style={styles.totalValue}>{tasks.length}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Overview</Text>
      <View style={styles.overviewRow}>
        <View style={[styles.overviewCard, { backgroundColor: Colors.successBg }]}>
          <View style={[styles.overviewIcon, { backgroundColor: Colors.success }]}>
            <MaterialIcons name="check-circle" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.overviewLabel}>Completed</Text>
          <Text style={styles.overviewValue}>{completedCount}</Text>
        </View>

        <View style={[styles.overviewCard, { backgroundColor: Colors.warningBg }]}>
          <View style={[styles.overviewIcon, { backgroundColor: Colors.warning }]}>
            <MaterialIcons name="access-time" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.overviewLabel}>Pending</Text>
          <Text style={styles.overviewValue}>{pendingCount}</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Deadlines</Text>
        <TouchableOpacity onPress={() => router.push("/deadlines")}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {upcomingTasks.length === 0 ? (
        <View style={styles.emptyCard}>
          <MaterialIcons
            name="event-available"
            size={32}
            color={Colors.primary}
          />
          <Text style={styles.emptyText}>
            No upcoming deadlines. Add a task to start planning!
          </Text>
        </View>
      ) : (
        <View style={styles.deadlineList}>
          {upcomingTasks.map((item) => {
            const diff = getDaysDifference(item.dueDate);
            const isUrgent = diff !== null && diff <= 1;

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.deadlineCard}
                onPress={() =>
                  router.push({
                    pathname: "/task/form",
                    params: { id: item.id },
                  })
                }
              >
                <View style={styles.deadlineIconBox}>
                  <MaterialIcons
                    name="calendar-today"
                    size={22}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.deadlineInfo}>
                  <Text style={styles.deadlineTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.deadlineDate,
                      isUrgent && { color: Colors.danger },
                    ]}
                  >
                    {formatDueDate(item.dueDate)} • {item.subject}
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => router.push("/task/form")}
      >
        <MaterialIcons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.addBtnText}>Add Task</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  subGreeting: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  bellDot: {
    position: "absolute",
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
  },
  totalCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryLight,
    borderRadius: 18,
    padding: 20,
    marginBottom: 22,
    gap: 16,
  },
  totalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
    marginBottom: 12,
  },
  overviewRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  overviewCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
  },
  overviewIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  overviewLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  overviewValue: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 2,
  },
  deadlineList: {
    gap: 10,
    marginBottom: 22,
  },
  deadlineCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  deadlineIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  deadlineInfo: {
    flex: 1,
  },
  deadlineTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  deadlineDate: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  addBtn: {
    flexDirection: "row",
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default HomeScreen;

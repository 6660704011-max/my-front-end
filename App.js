import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  StatusBar
} from 'react-native';

import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// แก้ IP Server ให้ถูก
const API_URL = "http://fms.pnu.ac.th:5000";

export default function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    student_id: '',
    password: '',
    role: 'student'
  });

  // ---------------- LOGIN ----------------
  const handleLogin = async () => {

    if (!loginEmail || !loginPassword) {
      Alert.alert("แจ้งเตือน", "กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    try {

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });

      const data = await response.json();

      if (data.success) {
        setCurrentUser(data.user);
        setIsLoggedIn(true);
        fetchUsers(data.user);
      } else {
        Alert.alert("ผิดพลาด", data.message);
      }

    } catch (error) {
      Alert.alert("Error", "เชื่อมต่อ Server ไม่ได้");
    }

  };

  // ---------------- READ USERS ----------------
  const fetchUsers = async (user) => {

    const target = user || currentUser;

    try {

      const response = await fetch(
        `${API_URL}/users/${target.role}/${target.student_id}`
      );

      const data = await response.json();
      setUsers(data);

    } catch (error) {
      console.log(error);
    }

  };

  // ---------------- SAVE (ADD / UPDATE) ----------------
  const handleSave = async () => {

    const url = editingId
      ? `${API_URL}/update/${editingId}`
      : `${API_URL}/register`;

    const method = editingId ? "PUT" : "POST";

    try {

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert("สำเร็จ", "บันทึกเรียบร้อย");
        setModalVisible(false);
        fetchUsers();
      }

    } catch (error) {
      Alert.alert("Error", "บันทึกไม่สำเร็จ");
    }

  };

  // ---------------- DELETE ----------------
  const confirmDelete = (id, name) => {

    Alert.alert(
      "ยืนยัน",
      `ลบคุณ ${name}?`,
      [
        { text: "ยกเลิก" },
        {
          text: "ลบ",
          style: "destructive",
          onPress: async () => {

            await fetch(`${API_URL}/delete/${id}`, {
              method: "DELETE"
            });

            fetchUsers();
          }
        }
      ]
    );

  };

  // ---------------- EDIT ----------------
  const openEditModal = (user) => {

    setEditingId(user.id);

    setFormData({
      name: user.name,
      email: user.email,
      student_id: user.student_id,
      password: "",
      role: user.role
    });

    setModalVisible(true);

  };

  // ---------------- LOGIN SCREEN ----------------
  if (!isLoggedIn) {

    return (

      <SafeAreaProvider>
        <SafeAreaView style={styles.loginContainer}>

          <Text style={styles.loginTitle}>PNU User System</Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={loginEmail}
            onChangeText={setLoginEmail}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={loginPassword}
            onChangeText={setLoginPassword}
          />

          <TouchableOpacity
            style={styles.loginBtn}
            onPress={handleLogin}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Login
            </Text>
          </TouchableOpacity>

        </SafeAreaView>
      </SafeAreaProvider>

    );

  }

  // ---------------- MAIN SCREEN ----------------
  return (

    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>

        <StatusBar barStyle="dark-content" />

        <View style={styles.header}>

          <View>
            <Text style={styles.headerTitle}>
              สวัสดีคุณ {currentUser.name}
            </Text>

            <Text style={styles.roleText}>
              สิทธิ์: {currentUser.role}
            </Text>
          </View>

          <View style={{ flexDirection: "row" }}>

            {currentUser.role === "admin" && (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {

                  setEditingId(null);

                  setFormData({
                    name: "",
                    email: "",
                    student_id: "",
                    password: "",
                    role: "student"
                  });

                  setModalVisible(true);

                }}
              >
                <Text style={{ color: "#fff" }}>+ เพิ่ม</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={() => {
                setIsLoggedIn(false);
                setCurrentUser(null);
              }}
            >
              <Text style={{ color: "#fff" }}>ออก</Text>
            </TouchableOpacity>

          </View>

        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 15 }}

          renderItem={({ item }) => (

            <View style={styles.card}>

              <View style={{ flex: 1 }}>
                <Text style={styles.nameText}>{item.name}</Text>
                <Text style={styles.subText}>{item.email}</Text>
                <Text style={styles.idText}>ID: {item.student_id}</Text>
              </View>

              {currentUser.role === "admin" && (

                <View style={styles.actionRow}>

                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => openEditModal(item)}
                  >
                    <Text style={styles.btnText}>แก้</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.delBtn}
                    onPress={() => confirmDelete(item.id, item.name)}
                  >
                    <Text style={styles.btnText}>ลบ</Text>
                  </TouchableOpacity>

                </View>

              )}

            </View>

          )}
        />

        {/* MODAL */}

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
        >

          <View style={styles.modalOverlay}>

            <View style={styles.modalContent}>

              <Text style={styles.modalTitle}>
                {editingId ? "แก้ไขสมาชิก" : "เพิ่มสมาชิก"}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="ชื่อ"
                value={formData.name}
                onChangeText={(t) =>
                  setFormData({ ...formData, name: t })
                }
              />

              <TextInput
                style={styles.input}
                placeholder="Email"
                value={formData.email}
                onChangeText={(t) =>
                  setFormData({ ...formData, email: t })
                }
              />

              {!editingId && (

                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Student ID"
                    value={formData.student_id}
                    onChangeText={(t) =>
                      setFormData({ ...formData, student_id: t })
                    }
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={formData.password}
                    onChangeText={(t) =>
                      setFormData({ ...formData, password: t })
                    }
                  />
                </>

              )}

              <View style={styles.modalButtons}>

                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text>ปิด</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#1a237e" }]}
                  onPress={handleSave}
                >
                  <Text style={{ color: "#fff" }}>บันทึก</Text>
                </TouchableOpacity>

              </View>

            </View>

          </View>

        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>

  );

}

const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: "#f0f2f5" },

  loginContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 30
  },

  loginTitle: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40
  },

  header: {
    padding: 20,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between"
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "bold"
  },

  roleText: {
    fontSize: 12
  },

  addBtn: {
    backgroundColor: "#4caf50",
    padding: 10,
    borderRadius: 8,
    marginRight: 5
  },

  logoutBtn: {
    backgroundColor: "#d32f2f",
    padding: 10,
    borderRadius: 8
  },

  input: {
    borderBottomWidth: 1,
    padding: 10,
    marginBottom: 15
  },

  loginBtn: {
    backgroundColor: "#1a237e",
    padding: 15,
    borderRadius: 10,
    alignItems: "center"
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row"
  },

  nameText: {
    fontSize: 16,
    fontWeight: "bold"
  },

  subText: {
    fontSize: 13
  },

  idText: {
    fontSize: 11
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center"
  },

  editBtn: {
    backgroundColor: "#ffa000",
    padding: 8,
    borderRadius: 6,
    marginRight: 5
  },

  delBtn: {
    backgroundColor: "#d32f2f",
    padding: 8,
    borderRadius: 6
  },

  btnText: {
    color: "#fff",
    fontSize: 11
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center"
  },

  modalContent: {
    backgroundColor: "#fff",
    width: "90%",
    padding: 20,
    borderRadius: 15
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center"
  },

  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  modalBtn: {
    flex: 0.45,
    padding: 12,
    borderRadius: 8,
    alignItems: "center"
  }

});
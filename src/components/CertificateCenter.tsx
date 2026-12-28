import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Award, CheckCircle2, Clock, Upload, XCircle } from "lucide-react-native";
import {
  useSeekerCertificates,
  useUploadCertificate,
} from "../hooks/useProfile";
import { CertificateStatus } from "../types/profile";
import { useToast } from "../context/ToastContext";

function StatusBadge({ status }: { status: CertificateStatus }) {
  if (status === "VERIFIED") {
    return (
      <View className="flex-row items-center bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
        <CheckCircle2 size={12} color="#059669" />
        <Text className="text-xs font-semibold text-brand-primary ml-1">
          Verified
        </Text>
      </View>
    );
  }
  if (status === "REJECTED") {
    return (
      <View className="flex-row items-center bg-rose-50 dark:bg-rose-950 px-2.5 py-1 rounded-full">
        <XCircle size={12} color="#e11d48" />
        <Text className="text-xs font-semibold text-brand-danger ml-1">
          Rejected
        </Text>
      </View>
    );
  }
  return (
    <View className="flex-row items-center bg-amber-50 dark:bg-amber-950 px-2.5 py-1 rounded-full">
      <Clock size={12} color="#d97706" />
      <Text className="text-xs font-semibold text-brand-warning ml-1">
        Pending
      </Text>
    </View>
  );
}

export function CertificateCenter() {
  const { showToast } = useToast();
  const { data: certificates = [], isLoading } = useSeekerCertificates();
  const uploadMutation = useUploadCertificate();

  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [selectedFile, setSelectedFile] = useState<{
    uri: string;
    name: string;
    mimeType: string;
  } | null>(null);

  const pickDocument = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setSelectedFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType ?? "application/pdf",
      });
    }
  };

  const pickCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Camera access is needed to scan certificates.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setSelectedFile({
        uri: asset.uri,
        name: `certificate-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
      });
    }
  };

  const handleUpload = async () => {
    if (!title.trim() || !issuer.trim() || !selectedFile) {
      Alert.alert("Missing fields", "Please enter title, issuer, and select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("issuer", issuer.trim());
    formData.append("file", {
      uri: selectedFile.uri,
      name: selectedFile.name,
      type: selectedFile.mimeType,
    } as unknown as Blob);

    try {
      await uploadMutation.mutateAsync(formData);
      showToast("Certificate uploaded", "success");
      setModalVisible(false);
      setTitle("");
      setIssuer("");
      setSelectedFile(null);
    } catch (err) {
      Alert.alert(
        "Upload failed",
        err instanceof Error ? err.message : "Could not upload certificate."
      );
    }
  };

  return (
    <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Award size={18} color="#4f46e5" />
          <Text className="text-sm font-semibold text-slate-900 dark:text-white ml-2">
            Certificate Verification
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="flex-row items-center bg-brand-primary px-3 py-1.5 rounded-lg"
        >
          <Upload size={14} color="#ffffff" />
          <Text className="text-xs font-semibold text-white ml-1">Add</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="small" color="#059669" />
      ) : certificates.length === 0 ? (
        <Text className="text-xs text-slate-500 dark:text-slate-400">
          No certificates submitted yet. Upload your degree or diploma to earn a
          Verified badge.
        </Text>
      ) : (
        <View className="gap-3">
          {certificates.map((cert) => (
            <View
              key={cert.id}
              className="border border-surface-border dark:border-surface-border-dark rounded-xl p-3"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1 mr-2">
                  <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                    {cert.title}
                  </Text>
                  <Text className="text-xs text-slate-500 dark:text-slate-400">
                    {cert.issuer}
                  </Text>
                </View>
                <StatusBadge status={cert.verification_status} />
              </View>
              {cert.verification_status === "REJECTED" && cert.admin_feedback && (
                <Text className="text-xs text-brand-danger mt-2">
                  Note: {cert.admin_feedback}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white dark:bg-surface-card-dark rounded-t-3xl p-6">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Upload Certificate
            </Text>

            <TextInput
              className="bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              placeholder="Certificate Title (e.g. BSc Computer Science)"
              placeholderTextColor="#94a3b8"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              className="bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-4"
              placeholder="Issuing Institution (e.g. UNIMA / MUBAS)"
              placeholderTextColor="#94a3b8"
              value={issuer}
              onChangeText={setIssuer}
            />

            <View className="flex-row gap-3 mb-4">
              <TouchableOpacity
                onPress={pickDocument}
                className="flex-1 border border-brand-primary rounded-xl py-2.5 items-center"
              >
                <Text className="text-brand-primary font-semibold text-xs">
                  Choose File / PDF
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={pickCamera}
                className="flex-1 border border-brand-secondary rounded-xl py-2.5 items-center"
              >
                <Text className="text-brand-secondary font-semibold text-xs">
                  Take Photo
                </Text>
              </TouchableOpacity>
            </View>

            {selectedFile && (
              <Text className="text-xs text-slate-600 dark:text-slate-300 mb-4">
                Selected: {selectedFile.name}
              </Text>
            )}

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 py-3 rounded-xl items-center"
              >
                <Text className="text-slate-800 dark:text-white font-semibold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleUpload}
                disabled={uploadMutation.isPending}
                className="flex-1 bg-brand-primary py-3 rounded-xl items-center"
              >
                {uploadMutation.isPending ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-white font-semibold">Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

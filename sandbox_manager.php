<?php
/**
 * SandboxManager Class
 * المسؤول عن إنشاء وإدارة حاويات Docker المعزولة لكل جلسة مستخدم.
 * يستخدم Docker Engine API (Remote API) للتواصل.
 */

class SandboxManager {
    // عنوان Docker API الافتراضي (يجب تفعيله في إعدادات Docker)
    private $dockerHost = "http://localhost:2375";
    
    // صورة النظام المصغر (تستخدم Alpine لسرعتها وخفتها)
    private $baseImage = "alpine:latest";

    /**
     * إنشاء بيئة Sandbox جديدة ومخصصة للمستخدم
     * @param string $userId معرف فريد للمستخدم
     * @return string|bool اسم الحاوية أو false عند الفشل
     */
    public function createSandbox($userId) {
        $containerName = "aman_tech_sb_" . md5($userId . time());
        
        $config = [
            "Image" => $this->baseImage,
            "Tty" => true,
            "OpenStdin" => true,
            "HostConfig" => [
                "Memory" => 52428800,         // تقييد الذاكرة بـ 50 ميجابايت
                "NanoCpus" => 500000000,      // تقييد المعالج بـ 0.5 نواة
                "NetworkMode" => "none",      // عزل كامل عن الشبكة
                "ReadonlyRootfs" => true,     // جعل نظام الملفات للقراءة فقط
                "PidsLimit" => 30,            // منع هجمات Fork Bomb
                "AutoRemove" => true          // حذف الحاوية تلقائياً عند الإيقاف
            ],
            "Cmd" => ["/bin/sh"]
        ];

        $response = $this->callApi("POST", "/containers/create?name=" . $containerName, $config);
        $result = json_decode($response, true);

        if (isset($result['Id'])) {
            $this->callApi("POST", "/containers/$containerName/start");
            return $containerName;
        }

        return false;
    }

    /**
     * تنفيذ أمر برمجي داخل الـ Sandbox واستقبال النتيجة
     */
    public function execute($containerName, $command) {
        $execConfig = [
            "AttachStdout" => true,
            "AttachStderr" => true,
            "Cmd" => ["/bin/sh", "-c", $command]
        ];

        $response = $this->callApi("POST", "/containers/$containerName/exec", $execConfig);
        $execId = json_decode($response, true)['Id'];

        return $this->callApi("POST", "/exec/$execId/start", ["Detach" => false]);
    }

    /**
     * إيقاف وتدمير الـ Sandbox فور انتهاء المهمة
     */
    public function destroy($containerName) {
        return $this->callApi("POST", "/containers/$containerName/stop");
    }

    /**
     * دالة مساعدة لإرسال الطلبات لـ Docker API باستخدام cURL
     */
    private function callApi($method, $path, $data = null) {
        $url = $this->dockerHost . $path;
        $ch = curl_init($url);
        
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);

        if ($data) {
            $jsonData = json_encode($data);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonData);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Content-Length: ' . strlen($jsonData)
            ]);
        }

        $result = curl_exec($ch);
        curl_close($ch);
        return $result;
    }
}
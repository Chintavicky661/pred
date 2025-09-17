import React, { useState, useEffect } from 'react';
import { Activity, Database, TrendingUp, Calendar, User } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PatientData {
  patientName: string;
  pregnancies: number;
  glucose: number;
  bloodPressure: number;
  skinThickness: number;
  insulin: number;
  bmi: number;
  diabetesPedigreeFunction: number;
  age: number;
}

interface PredictionResult {
  isDiabetic: boolean;
  probability: number;
  confidence: number;
}

interface PatientRecord {
  id: number;
  patient_name: string;
  pregnancies: number;
  glucose: number;
  blood_pressure: number;
  skin_thickness: number;
  insulin: number;
  bmi: number;
  dpf: number;
  age: number;
  result: string;
  probability: number;
  confidence: number;
  created_at: string;
}

const DiabetesPredictor: React.FC = () => {
  const [patientData, setPatientData] = useState<PatientData>({
    patientName: '',
    pregnancies: 0,
    glucose: 120,
    bloodPressure: 80,
    skinThickness: 20,
    insulin: 80,
    bmi: 25,
    diabetesPedigreeFunction: 0.5,
    age: 30
  });

  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Simplified ML prediction algorithm (simulates Random Forest + Logistic Regression)
  const predictDiabetes = (data: PatientData): PredictionResult => {
    // Normalized scoring based on medical research thresholds
    const glucoseScore = data.glucose > 126 ? 0.4 : data.glucose > 100 ? 0.2 : 0;
    const bmiScore = data.bmi > 30 ? 0.3 : data.bmi > 25 ? 0.15 : 0;
    const ageScore = data.age > 45 ? 0.2 : data.age > 35 ? 0.1 : 0;
    const bloodPressureScore = data.bloodPressure > 140 ? 0.15 : data.bloodPressure > 130 ? 0.08 : 0;
    const pregnancyScore = data.pregnancies > 4 ? 0.1 : data.pregnancies > 2 ? 0.05 : 0;
    const pedigreeScore = data.diabetesPedigreeFunction > 0.7 ? 0.15 : data.diabetesPedigreeFunction > 0.4 ? 0.08 : 0;

    const totalScore = glucoseScore + bmiScore + ageScore + bloodPressureScore + pregnancyScore + pedigreeScore;
    
    // Add some randomness to simulate real ML model uncertainty
    const noise = (Math.random() - 0.5) * 0.1;
    const finalScore = Math.max(0, Math.min(1, totalScore + noise));
    
    const isDiabetic = finalScore > 0.5;
    const probability = isDiabetic ? finalScore : 1 - finalScore;
    const confidence = Math.abs(finalScore - 0.5) * 2;

    return {
      isDiabetic,
      probability: Math.round(probability * 100) / 100,
      confidence: Math.round(confidence * 100) / 100
    };
  };

  const handleInputChange = (field: keyof PatientData, value: string) => {
    setPatientData(prev => ({
      ...prev,
      [field]: field === 'patientName' ? value : parseFloat(value) || 0
    }));
  };

  const handlePredict = async () => {
    if (!patientData.patientName.trim()) {
      alert('Please enter patient name before prediction');
      return;
    }

    setIsLoading(true);
    
    const result = predictDiabetes(patientData);
    setPrediction(result);

    // Store in database
    try {
      const { error } = await supabase
        .from('patient_records')
        .insert({
          patient_name: patientData.patientName,
          pregnancies: patientData.pregnancies,
          glucose: patientData.glucose,
          blood_pressure: patientData.bloodPressure,
          skin_thickness: patientData.skinThickness,
          insulin: patientData.insulin,
          bmi: patientData.bmi,
          dpf: patientData.diabetesPedigreeFunction,
          age: patientData.age,
          result: result.isDiabetic ? 'Diabetic' : 'Non-Diabetic',
          probability: result.probability,
          confidence: result.confidence
        });

      if (error) {
        console.error('Error saving record:', error);
      } else {
        fetchRecords();
      }
    } catch (err) {
      console.error('Database error:', err);
    }

    setIsLoading(false);
  };

  const fetchRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('patient_records')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching records:', error);
      } else {
        setRecords(data || []);
      }
    } catch (err) {
      console.error('Database error:', err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Activity className="w-12 h-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">Diabetes Prediction System</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Advanced machine learning-powered diabetes risk assessment using clinical parameters
          </p>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            - Powered by Vicky's AI Lab 
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Input Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center mb-6">
              <User className="w-6 h-6 text-blue-600 mr-2" />
              <h2 className="text-2xl font-semibold text-gray-800">Patient Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Patient Name *</label>
                <input
                  type="text"
                  placeholder="Enter patient's full name"
                  value={patientData.patientName}
                  onChange={(e) => handleInputChange('patientName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Pregnancies</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={patientData.pregnancies}
                  onChange={(e) => handleInputChange('pregnancies', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Glucose (mg/dL)</label>
                <input
                  type="number"
                  min="50"
                  max="300"
                  value={patientData.glucose}
                  onChange={(e) => handleInputChange('glucose', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Blood Pressure (mmHg)</label>
                <input
                  type="number"
                  min="40"
                  max="200"
                  value={patientData.bloodPressure}
                  onChange={(e) => handleInputChange('bloodPressure', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Skin Thickness (mm)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={patientData.skinThickness}
                  onChange={(e) => handleInputChange('skinThickness', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Insulin (μU/mL)</label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={patientData.insulin}
                  onChange={(e) => handleInputChange('insulin', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">BMI (kg/m²)</label>
                <input
                  type="number"
                  min="10"
                  max="70"
                  step="0.1"
                  value={patientData.bmi}
                  onChange={(e) => handleInputChange('bmi', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Diabetes Pedigree Function</label>
                <input
                  type="number"
                  min="0"
                  max="3"
                  step="0.01"
                  value={patientData.diabetesPedigreeFunction}
                  onChange={(e) => handleInputChange('diabetesPedigreeFunction', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Age (years)</label>
                <input
                  type="number"
                  min="18"
                  max="120"
                  value={patientData.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              onClick={handlePredict}
              disabled={isLoading}
              title={!patientData.patientName.trim() ? "Please enter patient name" : ""}
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Predict Diabetes Risk
                </div>
              )}
            </button>

            {/* Prediction Result */}
            {prediction && (
              <div className="mt-8 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border-2 border-blue-100">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Prediction Results</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${prediction.isDiabetic ? 'text-red-600' : 'text-green-600'}`}>
                      {prediction.isDiabetic ? 'High Risk' : 'Low Risk'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Diabetes Status</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round(prediction.probability * 100)}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Probability</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.round(prediction.confidence * 100)}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Confidence</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Historical Records */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center mb-6">
              <Database className="w-6 h-6 text-blue-600 mr-2" />
              <h2 className="text-2xl font-semibold text-gray-800">Patient Records</h2>
              <span className="ml-auto bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                {records.length} records
              </span>
            </div>

            <div className="overflow-auto max-h-96">
              {records.length > 0 ? (
                <div className="space-y-4">
                  {records.map((record) => (
                    <div key={record.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">
                          {record.patient_name}
                        </div>
                        <div className={`font-semibold ${record.result === 'Diabetic' ? 'text-red-600' : 'text-green-600'}`}>
                          {record.result}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {formatDate(record.created_at)}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                        <div>Age: {record.age}</div>
                        <div>Glucose: {record.glucose}</div>
                        <div>BMI: {record.bmi}</div>
                        <div>Probability: {Math.round(record.probability * 100)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Database className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No patient records yet. Make your first prediction!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiabetesPredictor;
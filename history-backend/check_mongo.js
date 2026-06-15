const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://admin:admin@ac-cvkj9w7-shard-00-00.pgowq7g.mongodb.net:27017,ac-cvkj9w7-shard-00-01.pgowq7g.mongodb.net:27017,ac-cvkj9w7-shard-00-02.pgowq7g.mongodb.net:27017/settings_db?ssl=true&replicaSet=atlas-e36unw-shard-0&authSource=admin&appName=Cluster0');
  console.log("MongoDB Connected Successfully");
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Collections in DB:", collections.map(c => c.name));
  
  const SettingsHistory = mongoose.connection.db.collection('settingshistories');
  const ConfigurationAudit = mongoose.connection.db.collection('configurationaudits');
  const VersionSnapshot = mongoose.connection.db.collection('versionsnapshots');
  
  console.log("Settings Histories:", await SettingsHistory.countDocuments());
  console.log("Configuration Audits:", await ConfigurationAudit.countDocuments());
  console.log("Version Snapshots:", await VersionSnapshot.countDocuments());

  // Let's create an audit manually to prove it works
  await ConfigurationAudit.insertOne({
    adminId: 1,
    settingKey: "TestAudit",
    oldValue: "No",
    newValue: "Yes",
    timestamp: new Date()
  });
  console.log("Inserted test audit record successfully.");
  console.log("Configuration Audits (After):", await ConfigurationAudit.countDocuments());

  await mongoose.disconnect();
}

check().catch(console.error);

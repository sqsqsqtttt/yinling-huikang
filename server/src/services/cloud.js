const cloud = require('wx-server-sdk')
const config = require('../config')

cloud.init({
  env: config.cloud.env
})

const storage = cloud.storage

async function getTemporaryUrl(fileID) {
  return new Promise((resolve, reject) => {
    storage.getTempFileURL({
      fileList: [fileID]
    }).then((res) => {
      if (res.fileList && res.fileList[0] && res.fileList[0].tempFileURL) {
        resolve(res.fileList[0].tempFileURL)
      } else {
        reject(new Error('获取临时URL失败'))
      }
    }).catch((err) => {
      reject(err)
    })
  })
}

module.exports = {
  getTemporaryUrl
}
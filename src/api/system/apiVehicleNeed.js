import request from '@/utils/request'

// 查询CMS空载具库存
export function getVehicleList(data) {
  return request({
    url: '/pda/jsy/getVehicleInventory',
    method: 'post',
    data
  })
}

// 查询载具需求单
export function getVehicleNeedList(data) {
  return request({
    url: '/system/vehicle/need/page',
    method: 'post',
    data
  })
}

// 更新载具需求单
export function updateVehicleNeed(data) {
  return request({
    url: '/system/vehicle/need',
    method: 'put',
    data
  })
}

// 同步载具需求单到CMS
export function syncToCms(data) {
  return request({
    url: '/pda/jsy/sendCmsVehicleNeedSync',
    method: 'post',
    data
  })
}

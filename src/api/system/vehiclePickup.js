import request from '@/utils/request'

// 查询到货绑定托盘列表
export function listVehiclePickup(query) {
  return request({
    url: '/system/tb/vehiclePickup/selectTbVehiclePickupList',
    method: 'get',
    params: query
  })
}


// 呆滞载具分析
export function idleVehicleAnalyze(query) {
  return request({
      url: '/system/tb/vehiclePickup/idleVehicleAnalyze',
      method: 'get',
      params: query
  })
}

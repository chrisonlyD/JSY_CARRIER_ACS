import request from '@/utils/request'


// 新增载具共管
export function addHistory(data) {
    return request({
        url: '/system/vehicleCommonTube/history',
        method: 'post',
        data: data
    })
}
// 查询用户列表Nopage
export function listUserNopage(query) {
    return request({
      url: '/system/vehicleCommonTube/history/userList',
      method: 'get',
      params: query
    })
  }
  // 查询用户列表Nopage
export function listUserNopage1(query) {
  return request({
    url: '/system/vehicleCommonTube/history/userList1',
    method: 'get',
    params: query
  })
}

  // 查询载具共管列表
export function listHistory(query) {
    return request({
        url: '/system/vehicleCommonTube/history/list',
        method: 'get',
        params: query
    })
}

  // 查询载具共管成品列表
  export function SelectionChangeFinished(query) {
    return request({
        url: '/system/vehicleCommonTube/history/finishedList',
        method: 'get',
        params: query
    })
}

  // 查询载具共管组件列表
  export function SelectionChangeAssembly(query) {
    return request({
        url: '/system/vehicleCommonTube/history/assemblyList',
        method: 'get',
        params: query
    })
}
        //回显批次号
        export function getlotNo(query) {
            return request({
              url: '/system/vehicleCommonTube/history/lotNo',
              method: 'get',
              params: query
            })
      }

      
// 查询载具共管详细
export function getHistory(id) {
    return request({
        url: '/system/vehicleCommonTube/history/' + id,
        method: 'get'
    })
}

// 标签作废
export function getCancel(id1) {
    return request({
        url: '/system/vehicleCommonTube/history/s/' + id1,
        method: 'get'
    })
}

// 绑定托盘
export function getBindingTray(query) {
    return request({
        url: '/system/vehicleCommonTube/history/getBindingTray',
        method: 'get',
        params: query
    })
}
// 标签解绑
export function getUnbinding(id1) {
    return request({
        url: '/system/vehicleCommonTube/history/s1/' + id1,
        method: 'get'
    })
}


// 标签出库
export function getOut(data) {
    return request({
        url: '/system/vehicleCommonTube/history/',
      method: 'put',
      data: data
    })
  }

  // 当前用户载具数量查询
export function listVehicle1(query) {
    return request({
      url: '/system/vehicleCommonTube/history/listVehicle1',
      method: 'get',
      params: query
    })
  }


// 标签归还
export function getReturn(data) {
    return request({
        url: '/system/vehicleCommonTube/history/return',
      method: 'put',
      data: data
    })
  }
  
// 包材组件查询
export function listAssemblyQuery(query) {
    return request({
      url: '/system/vehicleCommonTube/history/listAssemblyQuery',
      method: 'get',
      params: query
    })
  }
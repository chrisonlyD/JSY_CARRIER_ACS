import request from '@/utils/request'

// 查询财务费用数据列表
export function listExpense(query) {
    return request({
        url: '/system//financial/expense/list',
        method: 'get',
        params: query
    })
}
// 查询财务费用数据列表
export function listExpenseNoPass(query) {
  return request({
    url: '/system/financial/expense/listNoPass',
    method: 'get',
    params: query
  })
}
// 查询财务费用数据列表  统计模块
export function listExpense1(query) {
  return request({
    url: '/system/financial/expense/listQueryType1',
    method: 'get',
    params: query
  })
}

// 查询财务费用数据列表  统计模块
export function listExpense2(query) {
  return request({
    url: '/system/financial/expense/listQueryType2',
    method: 'get',
    params: query
  })
}

// 查询财务费用数据列表  统计模块
export function listExpense3(query) {
  return request({
    url: '/system/financial/expense/listQueryType3',
    method: 'get',
    params: query
  })
}
// 查询财务费用数据列表  统计模块
export function listExpense4(query) {
  return request({
    url: '/system/financial/expense/listQueryType4',
    method: 'get',
    params: query
  })
}

// 查询财务费用数据列表  统计模块
export function listExpense5(query) {
  return request({
    url: '/system/financial/expense/listQueryType5',
    method: 'get',
    params: query
  })
}
// 查询财务费用数据列表  统计模块
export function listExpense6(query) {
  return request({
    url: '/system/financial/expense/listQueryType6',
    method: 'get',
    params: query
  })
}



// 查询财务费用数据列表  统计模块
export function listPass(query) {
  return request({
    url: '/system/financial/expense/listPass',
    method: 'get',
    params: query
  })
}
// 查询财务费用数据详细
export function getExpense(id) {
    return request({
        url: '/system/financial/expense/' + id,
        method: 'get'
    })
}

// 财务图表信息数据
export function listMonthlyAmountChart(query) {
  return request({
    url: '/system/financial/expense/listMonthlyAmountChart',
    method: 'get',
    params: query
  })
}
// 新增财务费用数据
export function addExpense(data) {
    return request({
        url: '/system/financial/expense',
        method: 'post',
        data: data
    })
}

// 修改财务费用数据
export function updateExpense(data) {
    return request({
        url: '/system/financial/expense',
        method: 'put',
        data: data
    })
}

// 删除财务费用数据
export function delExpense(data) {
    return request({
        url: '/system/financial/expense/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

//批量通过
export function updateExpenseStatusPass(data) {
  return request({
    url: '/system/financial/expense/updateExpenseStatusPass',
    method: 'put',
    data: {ids: data}
  })
}
//批量驳回
export function updateExpenseStatusReject(data) {
  return request({
    url: '/system/financial/expense/updateExpenseStatusReject',
    method: 'put',
    data: {ids: data}
  })
}

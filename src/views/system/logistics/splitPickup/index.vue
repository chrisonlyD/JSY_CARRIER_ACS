<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="拣货单NO" prop="pickupCode" label-width="80px">
        <el-input v-model="queryParams.pickupCode" placeholder="请输入拣货单NO" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled>导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->

    <el-table v-loading="loading" :data="pickupList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="拣货单号" align="center" prop="pickupCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.pickupCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode" />
      <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" />
      <el-table-column label="拣货时间" align="center" prop="pickupTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.pickupTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="拣货状态" align="center" prop="billStatus">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_pickup_status" :value="scope.row.billStatus" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
      <el-table-column label="制单人" align="center" prop="createBy" width="180" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="拣货单NO" prop="pickupCode" label-width="120px">
              <el-input v-model="form.pickupCode" disabled style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" disabled style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单类型" prop="orderType" label-width="120px">
              <el-select style="width:220px" v-model="form.orderType" placeholder="请选择销售订单类型" clearable disabled>
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拣货时间" prop="pickupTime" label-width="120px">
              <el-date-picker clearable disabled v-model="form.pickupTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择到货时间" style="width:220px">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form.saleList" v-loading="loadingDetail" height="300"
         >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" width="200"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" width="200"
            :show-overflow-tooltip="true" />
          <el-table-column label="本次拣货" align="center" key="pickupNum" prop="pickupNum" :show-overflow-tooltip="true" width="150">
          </el-table-column>
          <el-table-column label="推荐库位" align="center" key="recommendStorageLocation" prop="recommendStorageLocation" width="200"
            :show-overflow-tooltip="true">
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>

  </div>
</template>

<script>
import { listpickup, getpickup } from "@/api/system/sale/pickup";

export default {
  name: "pickupQuery",
  dicts: ['sys_normal_disable', 'sales_approval_status', 'sale_order_type', 'tb_pickup_status'],
  data() {
    return {
      dateRange: [],
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩
      loadingDetail: true,
      materialList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiple1: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 物料需求单对象表格数据
      pickupList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        status: 0, billStatus: 1,
      },
            // 表单校验
            rules: {

      },
      // 表单参数
      form: {
        multipleSelection: [],
        saleOrderCode: null,
      },

    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询物料需求单对象列表 */
    getList() {
      this.loading = true;
      listpickup(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.pickupList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.multiple1 = true;
    },

    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleOrderCode: null,
        customerCode: null,
        pickupTime: null,
        pickupCode: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        multipleSelection2: [],
        saleList: []

      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 点击拣货单号 */
    handleUpdate(row) {
      this.reset();
      this.open = true;
      this.title = "拣货单详情";
      const id = row.id || this.ids
      this.currentDataId = id;
      this.billStatus = row.billStatus;
      getpickup(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
        this.loadingDetail = true;
        let b =[];
        for(let a=0;a<response.data.tbPickupDetail.length;a++){
         if(response.data.tbPickupDetail[a].pickupNum!=0&&response.data.tbPickupDetail[a].pickupNum!=''&&response.data.tbPickupDetail[a].pickupNum!=null){
            b.push(response.data.tbPickupDetail[a])
         }
        }
        this.form.saleList = b;
         b=[];
        this.loadingDetail = false;
      });
    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/pickup/export', {
        ...this.queryParams
      }, `demand_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>

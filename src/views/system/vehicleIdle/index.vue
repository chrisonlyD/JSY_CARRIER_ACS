<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
        <!-- <el-form-item label="拣货单" prop="pickupCode" label-width="80px" >
        <el-input
          style="width: 210px"
          v-model="queryParams.pickupCode"
          placeholder="请输入到货单NO"
          clearable
        />
      </el-form-item> -->
      <el-form-item label="物料名称" prop="materialCode" >
        <el-input
          style="width: 210px"
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO/名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="载具编码" prop="vehicleCode" >
        <el-input
          style="width: 210px"
          v-model="queryParams.vehicleCode"
          placeholder="请输入载具编码"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="滞留时长" prop="month" >
        <!-- <el-input
          style="width: 210px"
          v-model="queryParams.month"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        /> -->
        <el-select v-model="queryParams.month" placeholder="请选择" clearable style="width: 120px">
          <el-option v-for="dict in dict.type.idle_vehicle_analyze" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="queryParams.dateRange"
          style="width: 210px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
  
      <el-table v-loading="loading" :data="driverList">
        <el-table-column type="selection" width="55" align="center" />
        <!-- <el-table-column label="" align="center" prop="id" /> -->
        <el-table-column label="物料编码" align="center" prop="materialCode"  min-width="150px" fixed="left" />
        <el-table-column label="物料名称" align="center" prop="materialName"  min-width="200px" />
        <el-table-column label="滞留企业" align="center" prop="customerCode" min-width="150px" >
          <template v-slot="scope">
              {{ (scope.row.customerCode==null?"":scope.row.customerCode)+'/'+(scope.row.customerName==null?"":scope.row.customerName) }}
          </template>
        </el-table-column>
        <el-table-column label="载具编码" align="center" prop="vehicleCode" min-width="150px" />
        <el-table-column label="开始时间" align="center" prop="startTime" min-width="150px" />
        <el-table-column label="结束时间" align="center" prop="endTime" min-width="150px" />
        <el-table-column label="状态" align="center" prop="bindStatus" min-width="150px" >
          <template v-slot="scope">
            <el-tag v-if=" scope.row.bindStatus == '已回库'" type="success">{{ scope.row.bindStatus }}</el-tag>
            <el-tag v-if=" scope.row.bindStatus == '未回库'" type="danger">{{ scope.row.bindStatus }}</el-tag>
          </template>
        </el-table-column>
        <!-- <el-table-column label="所在地" align="center" prop="customerName" min-width="150px"/> -->
        <!-- <el-table-column label="所在库位" align="center" prop="vehicleLocation" min-width="100px"/> -->
        <!-- <el-table-column label="创建人" align="center" prop="createBy" min-width="150px" /> -->
        <el-table-column label="创建时间" align="center" prop="createTime" min-width="150px" />
      </el-table>
      
      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />
  
    </div>
  </template>
  
  <script>
  import { stringCodeAlarm } from "@/api/system/vehicle";
  import { idleVehicleAnalyze } from "@/api/system/vehiclePickup";
  export default {
    name: "Driver",
    dicts: ['idle_vehicle_analyze'],
    data() {
      return {
        // 遮罩层
        loading: false,
        // 选中数组
        ids: [],
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        // 月台司机表格数据
        driverList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 日期范围
        // dateRange: [],
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          month: '1',
          // pickupCode: null,
          vehicleCode: null,
          materialCode: null,
          // 开始与结束日期的值
          dateRange: [],
        },
        // 表单参数
        form: {},
              // 表单校验
        rules: {
        }
      };
    },
    created() {
       this.getList();
    },
    methods: {
      getList() {
        this.loading = true;
        idleVehicleAnalyze(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.driverList = response.rows;
          this.total = response.total;
          this.loading = false;
        }).catch(() => {
        this.loading = false;
      });
      },

        /** 搜索按钮操作 */
    handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
    },
    //重置
    resetQuery(){
      this.queryParams.pickupCode = '';
      this.queryParams.vehicleCode = '';
      this.queryParams.materialCode = '';
      this.queryParams.dateRange = [];
      this.getList();
    },
    }
  };
  </script>
  
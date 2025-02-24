<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="物料NO" prop="materialCode">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="客户NO" prop="customerCode">
        <el-input
          v-model="queryParams.customerCode"
          placeholder="请输入客户NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="vehicleList" >
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="物料类型" align="center" prop="tbMaterial.materialType"  >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_material_type" :value="scope.row.tbMaterial.materialType"/>
        </template>
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="tbMaterial.materialCode" />
      <el-table-column label="物料名称" align="center" prop="tbMaterial.materialName" />
      <el-table-column label="客户NO" align="center" prop="customerCode" />
      <el-table-column label="长" align="center" prop="tbMaterial.materialLength"  />
      <el-table-column label="宽" align="center" prop="tbMaterial.materialWidth"  />
      <el-table-column label="高" align="center" prop="tbMaterial.materialHeight" />
      <el-table-column label="企业外部(个)" align="center" prop="tbZhSum.outNum" />
      <el-table-column label="企业内部(个)" align="center" prop="innerNum" />
      <el-table-column label="库存数量(个)" align="center" prop="tbZhSum.stcokNum" />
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
import {listVehicle1,} from "@/api/system/vehicleCommonTube/history";
export default {
  name: "VehicleStockQuery",
  dicts: ['sys_normal_disable','tb_material_type'],
  data() {
    return {
      // 遮罩层
      loading: true,
      //删除按钮是否显示
      deleteFlag:false,
      //上线按钮是否显示
      vehicleOnlineFlag:false,
      //下线按钮是否显示
      vehicleOfflineFlag:false,
      //载具code列表
      vehicleCodeList:[],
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
      // 载具主数据表格数据
      vehicleList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //点击修改时获取本条数据ID
      currentDataId:null,
      //物料codelist
      materialCodeList:[],
      //物料materiallist
      materialList:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        vehicleCode: null,
        status: null,
        customerCode:null
      },

      // 表单参数
      form: {
        materialName:'',
        materialLength:'',
        materialHeight:'',
        materialWidth:'',
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();

  },
  methods: {
    /** 查询载具主数据列表 */
    getList() {
      this.loading = true;
      listVehicle1(this.queryParams).then(response => {
        this.vehicleList = response.rows;
        for(let i =0;i<response.rows.length;i++){
              response.rows[i].tbZhSum.outNum=response.rows[i].tbZhSum.outNum+0;
              this.vehicleList[i].innerNum=parseInt(response.rows[i].tbZhSum.stcokNum)-parseInt(response.rows[i].tbZhSum.outNum);
        }
        this.total = response.total;
        this.loading = false;
      });

    },


    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialCode: null,
        vehicleCode: null,
        onlineTime: null,
        offlineTime: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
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
      this.resetForm("queryForm");
      this.handleQuery();
    },

  }
};
</script>

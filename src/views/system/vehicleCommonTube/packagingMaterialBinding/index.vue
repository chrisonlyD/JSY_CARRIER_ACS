<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="批次号" prop="lotNo">
        <el-input
          v-model="queryParams.lotNo"
          placeholder="请输入批次号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="绑定状态" prop="bindingStatus">
        <el-select
          v-model="queryParams.bindingStatus"
          placeholder="请选择绑定状态"
          clearable

        >
          <el-option
            v-for="dict in dict.type.tb_zh_label_history_binding_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
      <el-form-item label="组件编号/名称" prop="assemblyCode" label-width="100px">
        <el-input
          v-model="queryParams.assemblyCode"
          placeholder="请输入组件编号/名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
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
    <el-table v-loading="loading" :data="historyList" >
      <el-table-column label="批次号" align="center" prop="lotNo" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.lotNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="所属成品" align="center" prop="tbPackingFinished.tbPackingMaterialFinishedName" />
      <el-table-column label="组件NO" align="center" prop="assemblyCode" />
      <el-table-column label="组件描述" align="center" prop="tbPackingAssembly.packingMaterialAssemblyName" />
      <el-table-column label="包装数量" align="center" prop="packingNum" />
      <el-table-column label="产地" align="center" prop="origin" >
        </el-table-column>
      <el-table-column label="供应商" align="center" prop="supplierName" />
      <el-table-column label="生产日期" align="center" prop="productionTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.productionTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="绑定托盘NO" align="center" prop="bindingPalletno" />
      <el-table-column label="绑定状态" align="center" prop="bindingStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_zh_label_history_binding_status" :value="scope.row.bindingStatus"/>
        </template>
        </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

     <!-- 回显框 -->
     <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-printer" size="mini"  @click="submitForm1" :disabled="multiple1">绑定托盘</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel"  key="a">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form :model="queryParamsVehicle" size="small" :inline="true" v-show="showSearch">
        <el-form-item label="载具NO/物料NO/名称" prop="vehicleCode">
          <el-input v-model="queryParamsVehicle.vehicleCode" placeholder="载具NO/物料NO/名称" clearable
            @keyup.enter.native="handleUpdate" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleUpdate">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="vehicleList" v-loading="loading1" @selection-change="handleSelectionVehicle" height="300" ref="tableDataRefs"   >
        <el-table-column type="selection" label="序号" width="100" align="center" />
        <el-table-column label="载具NO" align="center" prop="vehicleCode" >
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="载具名称" align="center" prop="tbMaterial.materialName" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      </el-table>
      <pagination v-show="totalVehicle > 0" :total="totalVehicle" :page.sync="queryParamsVehicle.pageNum"
        :limit.sync="queryParamsVehicle.pageSize" @pagination="handleUpdate" />
    </el-dialog>


  </div>

</template>
<style lang="scss" scoped>
::v-deep .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>
<script>
import {listHistory,getBindingTray} from "@/api/system/vehicleCommonTube/history";
import {listVehicle} from "@/api/system/vehicle";
export default {
  name: "PackagingMaterialBinding",
  dicts: ['tb_zh_label_history_origin','tb_zh_label_history_production_team','tb_zh_label_history_binding_status','sys_normal_disable'],
  data() {
    return {
      id:null,
      obtainData:[],
      vehicleList:[],
      vehicleList1:{},
      totalVehicle:0,
      dateRange: [],
      // 遮罩层
      loading: true,
      loading1: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple1:true,
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 载具共管表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        labelTitle: null,
        bindingPalletno: null,
        lotNo: null,
        finishedCode: null,
        assemblyCode: null,
        materialUnit: null,
        origin: null,
        supplierName: null,
        productionTime: null,
        productionTeam: null,
        qualityUser: null,
        qualityInfo: null,
        packingNum: null,
        bindingStatus: 0,
        targetLocation: null,
        status: null,
        companyId: null,
        packingMaterialAssemblyName:null
      },
            // 查询参数
       queryParamsVehicle: {
        pageNum: 1,
        pageSize: 10,
        vehicleCode:null,
        remark: "01",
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
    /** 查询载具共管列表 */
    getList() {
      this.loading = true;
      listHistory(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        response.rows.map(item=>{
        item.supplierName="("+item.supplierName+")"+item.tbCustomer.customerName;
        });
        this.historyList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    // 取消按钮
    cancel() {
      this.multiple1=true;
      this.open = false;
      this.queryParamsVehicle.vehicleCode='';
      this.queryParamsVehicle.pageNum=1;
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
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.multiple1=true;
      // if(row.bindingStatus=="3"){
      //   this.multiple1=true;
      // }else{
      //   this.multiple1=false;
      // }
      this.id=row.id;
      this.loading1 = true;
      listVehicle(this.queryParamsVehicle).then(response => {
        this.vehicleList = response.rows;
        this.totalVehicle = response.total;
        this.open = true;
        this.title = "载具信息";
        this.loading1 = false;
      });

    },
        // 多选框选中数据
    handleSelectionVehicle(selection, row) {
      // 判断长度等于1 获取
      if (selection.length === 1) {
        this.obtainData = selection[0]
      }
      if (selection.length > 1) {
        this.obtainData = selection[1]
        // shift() 方法用于把数组的第一个元素从其中删除，并返回第一个元素的值。
        // 该方法不创建新数组，而是直接修改原有的 arrayObject。
        let del_row = selection.shift()
        // 其余的都不选中
        this.$refs.tableDataRefs.toggleRowSelection(del_row, false)
      }
      if(selection.length===0){
        this.multiple1=true;
      }else{
        this.multiple1=false;
      }
    },


        /** 重置按钮操作 */
        resetQueryVehicle() {
      this.queryParamsVehicle.vehicleCode='';
      this.queryParamsVehicle.pageNum=1;
      listVehicle(this.queryParamsVehicle).then(response => {
        this.vehicleList = response.rows;
        this.totalVehicle = response.total;
      });
    },
    //点击绑定托盘
    submitForm1() {
              this.$modal.confirm('是否确认绑定', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
                let a= this.id;
                this.vehicleList1.id=a;
                this.vehicleList1.vehicleCode=this.obtainData.vehicleCode;
                let b =this.vehicleList1;
                getBindingTray(b).then(response => {
                  this.$modal.msgSuccess("绑定成功");
                  this.open = false;
                  this.getList();
                  this.multiple1=true;
                });
              }).catch(() => {

              });


    },


  }
};
</script>

<template>
  <div class="app-container">
    <el-row>
      <el-row :gutter="20">
          <el-col :span="24" align="center">
          <el-button  type="primary" icon="el-icon-printer" size="medium" style="font-size: 16px;" @click="submitForm">保存标签</el-button>
          <el-button  type="primary" icon="el-icon-printer" size="medium" style="font-size: 16px;" @click="submitForm1" >打印标签</el-button>
          </el-col>
      </el-row>
        <el-divider style="margin: 0px;"></el-divider>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="9" :offset="4">
            <el-form-item label="所属成品NO" prop="finishedCode"  label-width="150px">
            <el-input v-model="form.finishedCode" placeholder="请选择所属成品"  style="width:350px" disabled/>
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddFinished" >选择成品</el-button>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
            <el-form-item label="成品名称" prop="tbPackingMaterialFinishedName" >
            <el-input v-model="form.tbPackingMaterialFinishedName" placeholder="成品名称"  style="width:350px" disabled/>
          </el-form-item>
            </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="组件NO" prop="assemblyCode" >
            <el-input v-model="form.assemblyCode" placeholder="请选择组件NO" style="width:350px" disabled/>
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddAssembly" :disabled="multiple1" >选择组件</el-button>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="组件名称" prop="packingMaterialAssemblyName" >
                <el-input v-model="form.packingMaterialAssemblyName" placeholder="组件名称" style="width:350px" disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="计数单位" prop="packingUnitCode" >
            <el-input v-model="form.packingUnitCode" placeholder="计数单位" style="width:350px"  disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="单位名称" prop="packingUnitName" >
                <el-input v-model="form.packingUnitName" placeholder="单位名称" style="width:350px" disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="9" :offset="3">
            <el-form-item label="每托最大包装件数" prop="maxPackingNum" label-width="220px">
            <el-input v-model="form.maxPackingNum" placeholder="每托最大包装件数" style="width:350px" disabled />
          </el-form-item>
          </el-col>
          <el-col :span="9" >
              <el-form-item label="单层/单箱数量" prop="perQuantity" label-width="150px">
                <el-input v-model="form.perQuantity" placeholder="单层/单箱数量" style="width:350px" disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="层数/箱数" prop="packingNum1" >
            <el-input v-model="form.packingNum1" placeholder="层数/箱数" style="width:350px" disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="包装数量" prop="packingQuantity" >
                <el-input v-model="form.packingQuantity" placeholder="包装数量" style="width:350px" disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-divider style="margin: 0px;"></el-divider>



        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="批次号" prop="lotNo" >
            <el-input v-model="form.lotNo" placeholder="批次号" style="width:350px" disabled />
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="产地" prop="origin" >
                <el-select style="width:350px" v-model="form.origin" placeholder="请选择产地" clearable
              >
                <el-option v-for="dict in dict.type.tb_zh_label_history_origin" :key="dict.value" :label="dict.label"
                  :value="dict.label" />
              </el-select>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="3" :offset="5">
            <el-form-item label="包装数量" prop="packingQuantity" >
            <el-input v-model="form.packingQuantity" placeholder="包装数量" style="width:120px"  disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="5" >
            <el-form-item label="计数单位" prop="materialUnit" label-width="80px" >
            <el-input v-model="form.materialUnit" placeholder="计数单位" style="width:140px"  disabled/>
          </el-form-item>
          </el-col>

          <el-col :span="8" >
              <el-form-item label="供应商" prop="supplierName" >
                <el-select v-model="form.supplierName" clearable placeholder="请选择供应商" filterable style="width:350px" >
                <el-option v-for="(item) in customerList" :label="item.customerCode" :key="item.customerCode" :value="item.customerCode" filterable></el-option>
              </el-select>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="生产日期" prop="productionTime" >
            <el-date-picker clearable
            v-model="form.productionTime" disabled
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择生产日期"
            style="width:350px">
          </el-date-picker>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="生产班组" prop="productionTeam" >
                <el-select style="width:350px" v-model="form.productionTeam" placeholder="请选择生产班组" clearable
              >
                <el-option v-for="dict in dict.type.tb_zh_label_history_production_team" :key="dict.value" :label="dict.label"
                  :value="dict.label" />
              </el-select>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="质检员" prop="qualityUser" >
            <el-select v-model="form.qualityUser" clearable placeholder="请选择质检员" filterable style="width:350px"  >
                <el-option v-for="(item) in qualityList" :label="item.nickName" :key="item.userName" :value="item.nickName" filterable></el-option>
              </el-select>
          </el-form-item>
          </el-col>
          <el-col :span="8" >
              <el-form-item label="质检信息" prop="qualityInfo" >
                <el-input v-model="form.qualityInfo" placeholder="请输入质检信息" style="width:350px"/>
              </el-form-item>
            </el-col>
        </el-row>
      </el-form>
    </el-row>

<!-- 打印样式 -->
  <div id="printDIV"  style="display:none"  >
  <table width="600" border="0" align="center"  >
    <tr >
      <th align="center" valign="middle" colspan="2">
        产品标签
       </th>
      </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">包材组件编号:{{ form.assemblyCode }}</td>
    <th rowspan="3"  width="50%" align="left" style="padding-left:10px;"><span id="qrCodeImgId" ref="qrCodeImg" style="float:left"></span></th>
  </tr>
  <tr align="center" valign="middle" >
    <td width="50%" align="left" style="padding-left:10px;">包材组件名称：{{form.packingMaterialAssemblyName  }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">供应商名称：{{ form.supplierName }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签生产日期：{{ form.productionTime }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">标签产地：{{form.origin  }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签批次号：{{ form.lotNo }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">生产班组：{{ form.productionTeam }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签包装数量：{{ form.packingQuantity }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">质检信息：{{ form.qualityInfo }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签质检员：{{ form.qualityUser }}</td>
  </tr>
  </table>
</div>


    <!-- 添加成品弹出框 -->
    <el-dialog center :title="title1" :visible.sync="open1" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelFinished" @submit.native.prevent>

      <el-form :model="queryParamsFinished" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormFinished" size="mini" icon="el-icon-circle-check"
          :disabled="multiple5">确 定 </el-button>
        </el-form-item>
        <el-form-item label="成品NO/名称:" prop="tbPackingMaterialFinishedName">
          <el-input v-model="queryParamsFinished.tbPackingMaterialFinishedName" placeholder="成品NO/名称" clearable
            @keyup.enter.native="handleQueryFinished" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryFinished">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryFinished">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="FinishedList" v-loading="loadingTable" @selection-change="handFinished" height="300" ref="tableDataRefs">
        <el-table-column type="selection" label="序号" width="100" align="center" />
        <el-table-column label="成品NO" align="center" prop="packingMaterialFinishedCode">
      </el-table-column>
      <el-table-column label="成品名称描述" align="center" prop="tbPackingMaterialFinishedName" />
      </el-table>
      <pagination v-show="totalFinished > 0" :total="totalFinished" :page.sync="queryParamsFinished.pageNum"
        :limit.sync="queryParamsFinished.pageSize" @pagination="handleSelectionFinished" />
    </el-dialog>
        <!-- 添加组件弹出框 -->
        <el-dialog center :title="title2" :visible.sync="open2" width="80%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelAssembly" @submit.native.prevent>

      <el-form :model="queryParamsAssembly" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormAssembly" size="mini" icon="el-icon-circle-check"
          :disabled="multiple5">确 定 </el-button>
        </el-form-item>
        <el-form-item label="组件NO/名称:" prop="packingMaterialAssemblyName">
          <el-input v-model="queryParamsAssembly.packingMaterialAssemblyName" placeholder="组件NO/名称" clearable
            @keyup.enter.native="handleQueryAssembly" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryAssembly">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryAssembly">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="AssemblyList" v-loading="loadingTable1" @selection-change="handAssembly" height="300" ref="tableDataRefs">
        <el-table-column type="selection" label="序号" width="100" align="center" />
        <el-table-column label="组件NO" align="center" prop="packingMaterialAssemblyCode"  width="200">
      </el-table-column>
      <el-table-column label="组件名称描述" align="center" prop="packingMaterialAssemblyName" width="500"/>
      <el-table-column label="计数单位" align="center" prop="packingUnitCode" />
      <el-table-column label="单位名称" align="center" prop="packingUnitName" />
      <el-table-column label="每托包装件数(max)" align="center" prop="maxPackingNum" width="170" />
      <el-table-column label="单层/单箱数量" align="center" prop="perQuantity" />
      <el-table-column label="层数/箱数" align="center" prop="packingNum" />
      <el-table-column label="包装数量" align="center" prop="packingQuantity" />
      </el-table>
      <pagination v-show="totalAssembly > 0" :total="totalAssembly" :page.sync="queryParamsAssembly.pageNum"
        :limit.sync="queryParamsAssembly.pageSize" @pagination="handleSelectionAssembly" />
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
::v-deep .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>
<script>
import { addHistory, listUserNopage1 ,SelectionChangeFinished,SelectionChangeAssembly,getlotNo,stowageList} from "@/api/system/vehicleCommonTube/history";
import { listCustomerList} from "@/api/system/customer";
import QRCode from "qrcodejs2";
import { getLodop } from "@/api/system/LodopFuncs";
export default {
  name: "PackagingMaterialLabel",
  dicts: ['tb_zh_label_history_origin','tb_zh_label_history_production_team'],
  data() {
    return {

      a:null,
      totalAssembly:0,
      AssemblyList:[],
      FinishedList:[],
      totalFinished:0,
      loadingTable:true,
      loadingTable1:true,
      qualityList:[],
      customerList:[],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      single1: true,
      // 非多个禁用
      multiple: true,
      multiple1: true,
      multiple5: true,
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
      open1:false,
      title1: "",
      open2:false,
      title2: "",
      // 表单参数
      form: {},
      //新增页面添加物料弹出库参数
      queryParamsFinished: {
        pageNum: 1,
        pageSize: 10,
        tbPackingMaterialFinishedName: null,
      },
      queryParamsAssembly: {
        pageNum: 1,
        pageSize: 10,
        packingMaterialAssemblyName: null,
        packingMaterialFinishedCode:null,
      },
      // 表单校验
      rules: {
        origin: [
          { required: true, message: "请选择产地", trigger: "blur" }
        ],
        productionTime: [
          { required: true, message: "请选择时间", trigger: "blur" }
        ],
        supplierName: [
          { required: true, message: "请选择供应商", trigger: "blur" }
        ],
        productionTeam: [
          { required: true, message: "请选择生产班组", trigger: "blur" }
        ],
        qualityUser: [
          { required: true, message: "请选择质检员", trigger: "blur" }
        ],
        qualityInfo: [
          { required: true, message: "请输入质检信息", trigger: "blur" }
        ],
        assemblyCode: [
          { required: true, message: "请选择组件", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getCustomerList();
    this.getUserList();
    this.getlotNo();
    this.form.productionTime= this.getNowTime();
  },
  methods: {
    // 表单重置
    reset() {
      this.form = {
        id: null,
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
        packingNum1: null,
        bindingStatus: "0",
        targetLocation: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        tbPackingMaterialFinishedName:null,
        packingMaterialAssemblyName:null,
        packingUnitCode:null,
        packingUnitName:null,
        maxPackingNum:null,
        perQuantity:null,
        packingQuantity:null,
        multipleSelection:[],
        multipleSelection1:[],
        outStatus:null,

      };
      this.resetForm("form");
    },
    //自动生产批次号
    getlotNo(){
      getlotNo().then(response => {
        this.form.lotNo=response.data.lotNo;
      });
    },
    //回显供应商下拉框
    getCustomerList() {
      listCustomerList().then(response => {
        let c = [];
        for (let a = 0; a < response.data.length; a++) {
          response.data[a].customerCode = "(" + response.data[a].customerCode + ")" + response.data[a].customerName;
          if (response.data[a].customerType == "gys") {
            c.push(response.data[a]);
          }
        }
        this.customerList = c;
      });
    },
    getUserList() {
       //获取用户表
       listUserNopage1().then(response => {
        this.qualityList = response.data;
      });
    },

    //点击选择成品
    handleAddFinished() {
        this.form.assemblyCode=null;
        this.form.packingMaterialAssemblyName=null;
        this.form.packingUnitCode=null;
        this.form.materialUnit=null;
        this.form.packingUnitName=null;
        this.form.maxPackingNum=null;
        this.form.packingQuantity=null;
        this.form.perQuantity=null;
        this.form.packingNum=null;
      this.open1 = true;
      this.title1 = "选择成品";
      this.handleSelectionFinished();
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryFinished() {
      this.queryParamsFinished.pageNum = 1;
      this.handleSelectionFinished();
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryFinished() {
      this.queryParamsFinished.tbPackingMaterialFinishedName = "";
      this.handleSelectionFinished();
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionFinished() {
      this.loadingTable = true;
      SelectionChangeFinished(this.queryParamsFinished).then(response => {
        this.FinishedList = response.rows;
        this.totalFinished = response.total;
        this.loadingTable = false;

      });
    },
    cancelFinished() {
      this.open1 = false;
      this.queryParamsFinished.tbPackingMaterialFinishedName = "";
      this.queryParamsFinished.pageNum = 1;
    },
        //新增页面添加物料按钮表格数据多选框状态改变
        handFinished(selection) {
        // 判断长度等于1 获取
        if (selection.length === 1) {
          this.form.multipleSelection = selection
      }
      if (selection.length > 1) {
        this.form.multipleSelection = selection[1]
        // shift() 方法用于把数组的第一个元素从其中删除，并返回第一个元素的值。
        // 该方法不创建新数组，而是直接修改原有的 arrayObject。
        let del_row = selection.shift()
        // 其余的都不选中
        this.$refs.tableDataRefs.toggleRowSelection(del_row, false)
      }
      if(selection.length===0){
        this.multiple5=true;
      }else{
        this.multiple5=false;
      }

    },
     /** 新增页面添加物料按钮表格确定按钮 */
     submitFormFinished() {

      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        this.form.finishedCode=this.form.multipleSelection[i].packingMaterialFinishedCode;
        this.form.tbPackingMaterialFinishedName=this.form.multipleSelection[i].tbPackingMaterialFinishedName;

      }
      if(this.form.finishedCode!='' &&this.form.finishedCode!=null){
        this.multiple1 = false;
      }
      this.$modal.msgSuccess("选择成品成功");
      this.queryParamsFinished.tbPackingMaterialFinishedName = "";
      this.queryParamsFinished.pageNum = 1;
      this.form.multipleSelection = [];
      this.open1 = false;

    },


     //点击选择组件///////////////////
     handleAddAssembly() {
      this.open2 = true;
      this.title2 = "选择组件";
      this.handleSelectionAssembly();
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryAssembly() {
      this.queryParamsAssembly.pageNum = 1;
      this.handleSelectionAssembly();
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryAssembly() {
      this.queryParamsAssembly.packingMaterialAssemblyName = "";
      this.handleSelectionAssembly();
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionAssembly() {
      this.loadingTable1 = true;
      this.queryParamsAssembly.packingMaterialFinishedCode=this.form.finishedCode;
      stowageList(this.queryParamsAssembly).then(response => {
        this.AssemblyList = response.rows;
        this.totalAssembly = response.total;
        this.loadingTable1 = false;

      });
    },
    cancelAssembly() {
      this.open2 = false;
      this.queryParamsAssembly.packingMaterialAssemblyName = "";
      this.queryParamsAssembly.pageNum = 1;
    },
        //新增页面添加物料按钮表格数据多选框状态改变
        handAssembly(selection) {
             // 判断长度等于1 获取
             if (selection.length === 1) {
              this.form.multipleSelection1 = selection
      }
      if (selection.length > 1) {
        this.form.multipleSelection1 = selection[1]
        // shift() 方法用于把数组的第一个元素从其中删除，并返回第一个元素的值。
        // 该方法不创建新数组，而是直接修改原有的 arrayObject。
        let del_row = selection.shift()
        // 其余的都不选中
        this.$refs.tableDataRefs.toggleRowSelection(del_row, false)
      }
      if(selection.length===0){
        this.multiple5=true;
      }else{
        this.multiple5=false;
      }
    },
     /** 新增页面添加物料按钮表格确定按钮 */
     submitFormAssembly() {
      for (var i = 0; i < this.form.multipleSelection1.length; i++) {
        this.form.assemblyCode=this.form.multipleSelection1[i].packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyName=this.form.multipleSelection1[i].packingMaterialAssemblyName;
        this.form.packingUnitCode=this.form.multipleSelection1[i].packingUnitCode;
        this.form.materialUnit=this.form.multipleSelection1[i].packingUnitCode;
        this.form.packingUnitName=this.form.multipleSelection1[i].packingUnitName;
        this.form.maxPackingNum=this.form.multipleSelection1[i].maxPackingNum;
        this.form.packingQuantity=this.form.multipleSelection1[i].packingQuantity;
        this.form.perQuantity=this.form.multipleSelection1[i].perQuantity;
        this.form.packingNum1=this.form.multipleSelection1[i].packingNum;

      }
      this.$modal.msgSuccess("选择组件成功");
      this.queryParamsAssembly.packingMaterialAssemblyName = "";
      this.queryParamsAssembly.pageNum = 1;
      this.form.multipleSelection1 = [];
      this.open2 = false;

    },


    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.$modal.confirm('是否确认保存', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.form.packingNum = this.form.packingQuantity;
          let index = null;
          for (var i = 0; i < this.form.supplierName.length; i++) {
            if (this.form.supplierName[i] == ')') {
              index = i;
            }
          }
          let a = this.form.supplierName
          this.form.supplierName = this.form.supplierName.slice(1, index)

          this.form.bindingStatus = "0";
            addHistory(this.form).then(response => {
              this.$modal.msgSuccess("保存成功");
              this.getlotNo();
              this.form.productionTime= this.getNowTime();
              this.multiple1 = true;
              this.form.supplierName = a;
            });
          }).catch(() => {
          });


        }
      });
    },


    /** 打印标签 */
    submitForm1() {
          this.$refs["form"].validate(valid => {
            if (valid) {
              this.$modal.confirm('是否确认打印', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
          this.form.packingNum = this.form.packingQuantity;
          let index = null;
          for (var i = 0; i < this.form.supplierName.length; i++) {
            if (this.form.supplierName[i] == ')') {
              index = i;
            }
          }
          this.a = this.form.supplierName
          this.form.supplierName = this.form.supplierName.slice(1, index)
          this.form.bindingStatus = "0";
          this.form.outStatus = "0";
            addHistory(this.form).then(response => {
              this.getlotNo();
              this.form.productionTime= this.getNowTime();
              this.multiple1 = true;
              this.creatQrCode()
              setTimeout(this.btnClickPrint2, 50);
            });
              }).catch(() => {
                return ;
              });
            }
          });
    },


    btnClickPrint2(){
      this.$refs["form"].validate(valid => {
        if (valid) {
      // this.creatQrCode()
      const LODOP = getLodop()
      if (LODOP) {
        var strBodyStyle = '<style>'
        strBodyStyle += '</style>' //设置打印样式
         var strFormHtml = strBodyStyle + '<body>' +document.getElementById('printDIV').innerHTML + '</body>'   //获取打印内容
        LODOP.PRINT_INIT('')  //初始化
        LODOP.SET_PRINT_PAGESIZE(1, 0, 0, 'A4')  //设置横向
        LODOP.ADD_PRINT_HTM('1%', '1%', '98%', '98%', strFormHtml)    //设置打印内容
        LODOP.SET_PREVIEW_WINDOW(2, 0, 0, 800, 600, '')  //设置预览窗口模式和大小
        LODOP.PREVIEW()
        this.form.supplierName = this.a;
        document.getElementById("qrCodeImgId").innerHTML=''
      }
    }
      })
          this.reset();
        this.getlotNo();
        this.form.productionTime= this.getNowTime();
        this.multiple1 = true;
        return Promise.resolve("printOver")
    },
    async creatQrCode() {
        var qrcode = new QRCode(this.$refs.qrCodeImg, {
            text:"1&"+this.form.assemblyCode
                   +"&"+this.form.packingMaterialAssemblyName
                   +"&"+this.form.supplierName
                   +"&"+this.form.productionTime
                   +"&"+this.form.lotNo
                   +"&"+this.form.packingQuantity
                   +"&"+this.form.qualityUser
                   +"&"+this.form.origin
                   +"&"+this.form.productionTeam
                   +"&"+this.form.qualityInfo, // 需要转换为二维码的内容
            width: 100,
            height: 100,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.L
        })
        return Promise.resolve()
    },
        //获取当前时间
        getNowTime() {
      var date = new Date();
      //年 getFullYear()：四位数字返回年份
      var year = date.getFullYear();  //getFullYear()代替getYear()
      //月 getMonth()：0 ~ 11
      var month = date.getMonth() + 1;
      //日 getDate()：(1 ~ 31)
      var day = date.getDate();
      //时 getHours()：(0 ~ 23)
      var hour = date.getHours();
      //分 getMinutes()： (0 ~ 59)
      var minute = date.getMinutes();
      //秒 getSeconds()：(0 ~ 59)
      var second = date.getSeconds();

      var time = year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },
  }
};
</script>


